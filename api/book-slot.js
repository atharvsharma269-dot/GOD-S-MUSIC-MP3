const tls = require('tls');

const STUDIO_BOOKING_EMAIL = 'editornitt07@gmail.com';

function sendViaGmailSmtp({ name, email, phone, service, date, time }) {
  const pass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  if (!pass) return Promise.resolve(false);
  const user = STUDIO_BOOKING_EMAIL;

  return new Promise((resolve) => {
    const socket = tls.connect(465, 'smtp.gmail.com', { servername: 'smtp.gmail.com' });
    let buf = '';
    let step = 0;
    let settled = false;
    const done = (ok) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(5000, () => done(false));
    socket.on('error', () => done(false));

    const sendLine = (line) => socket.write(`${line}\r\n`);
    socket.on('data', (chunk) => {
      buf += chunk.toString('utf8');
      if (!buf.includes('\r\n')) return;
      const lines = buf.split('\r\n');
      buf = lines.pop() || '';
      const last = lines.filter(Boolean).pop() || '';
      if (!/^\d{3}\s/.test(last)) return;
      const code = Number(last.slice(0, 3));
      if (code >= 400) return done(false);

      if (step === 0) { step = 1; sendLine('EHLO vercel'); }
      else if (step === 1) { step = 2; sendLine('AUTH LOGIN'); }
      else if (step === 2) { step = 3; sendLine(Buffer.from(user).toString('base64')); }
      else if (step === 3) { step = 4; sendLine(Buffer.from(pass).toString('base64')); }
      else if (step === 4) { step = 5; sendLine(`MAIL FROM:<${user}>`); }
      else if (step === 5) { step = 6; sendLine(`RCPT TO:<${user}>`); }
      else if (step === 6) { step = 7; sendLine('DATA'); }
      else if (step === 7) {
        step = 8;
        const msg = [
          `From: "GOD'S MUSIC MP3" <${user}>`,
          `To: <${user}>`,
          `Reply-To: <${email}>`,
          `Subject: New Studio Slot Booking: ${name} (${date} ${time})`,
          'Content-Type: text/plain; charset=utf-8',
          '',
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone}`,
          `Service: ${service}`,
          `Date: ${date}`,
          `Time: ${time}`,
          '.',
        ].join('\r\n');
        sendLine(msg);
      } else if (step === 8) { step = 9; sendLine('QUIT'); done(true); }
    });
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const name = String(body.name || '').trim().slice(0, 120);
    const email = String(body.email || '').trim().slice(0, 160);
    const phone = String(body.phone || '').trim().slice(0, 24);
    const service = String(body.service || '').trim().slice(0, 160);
    const date = String(body.date || '').trim().slice(0, 20);
    const time = String(body.time || '').trim().slice(0, 20);

    if (!name || !email || !email.includes('@') || !phone || !service || !date || !time) {
      return res.status(400).json({ error: 'Name, valid email, phone, service, date, and time are required.' });
    }

    let emailForwarded = await sendViaGmailSmtp({ name, email, phone, service, date, time });
    if (!emailForwarded && req.headers.host && !req.headers.host.includes('localhost')) {
      try {
        const origin = `https://${req.headers.host}`;
        const mailRes = await fetch(`https://formsubmit.co/ajax/${STUDIO_BOOKING_EMAIL}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Origin: origin,
            Referer: `${origin}/`,
          },
          body: JSON.stringify({
            _subject: `New Studio Slot Booking: ${name} (${date} ${time})`,
            _replyto: email,
            email,
            Name: name,
            Email: email,
            Phone: phone,
            Service: service,
            Date: date,
            Time: time,
          }),
          signal: AbortSignal.timeout(6000),
        });
        const mailJson = await mailRes.json().catch(() => null);
        emailForwarded = Boolean(
          mailRes.ok && (mailJson?.success === 'true' || mailJson?.success === true)
        );
      } catch {
        emailForwarded = false;
      }
    }

    return res.status(201).json({
      ok: true,
      booking: { name, email, phone, service, date, time, to: STUDIO_BOOKING_EMAIL },
      emailForwarded,
    });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Invalid request' });
  }
};
