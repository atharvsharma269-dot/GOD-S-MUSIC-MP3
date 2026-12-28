import { COURSES } from './courses-data.js';
import { createAppToolIcon } from './tool-icons.js';

const MODULE_ENRICH = {
  // Music Production
  'Introduction to Music Production': {
    iconName: 'FL Studio',
    hindi: 'ध्वनि की पहली समझ से शुरू होता है सफ़र, जहाँ हर धड़कन सुर बनती है और हर खामोशी गीत।',
    assignment: 'Analyze two hit Bollywood or folk tracks and map their BPM, song structure, and chord mood inside your DAW.',
  },
  'Professional Music Software': {
    iconName: 'Logic Pro',
    hindi: 'जब साफ़ हो सधे हुए औज़ारों का हुनर, तो हर कल्पना स्टूडियो में ज़िंदा हो उठती है।',
    assignment: 'Build the same 8-bar drum and chord loop inside two DAWs to master routing, shortcuts, and session templates.',
  },
  'Beat Making & Composition': {
    iconName: 'Ableton Live',
    hindi: 'ताल में हो रूह और धुन में हो अपनापन, तभी एक सादा-सा लूप दिलों पर छा जाता है।',
    assignment: 'Compose a complete 60-second original beat with intro, hook, bassline, and melodic switch-up.',
  },
  'Recording & Sound Engineering': {
    iconName: 'Pro Tools',
    hindi: 'माइक के सामने सिर्फ़ आवाज़ नहीं जाती, एहसास उतरता है — और हम उसे साफ़ संभालते हैं।',
    assignment: 'Set up mic placement, gain staging, and record clean lead vocals plus an acoustic instrument take in the booth.',
  },
  'Mixing & Mastering': {
    iconName: 'Studio One',
    hindi: 'हर सुर को अपनी जगह देना ही असली कारीगरी है, ताकि गीत हर स्पीकर पर खिलकर बोले।',
    assignment: 'Mix and master a multi-track song with balanced EQ, compression, vocal depth, and streaming-ready loudness (-14 LUFS).',
  },
  'Final Project & Free Instruments': {
    iconName: 'Harmonium',
    hindi: 'हाथ जब साज़ छूते हैं और मन राग चुनता है, तब जन्म लेता है आपका पहला असली गीत।',
    assignment: 'Produce, record, mix, and master one full original song ready for YouTube and streaming release.',
  },
  // Video Editing & Graphic Design
  'Adobe Premiere Pro': {
    iconName: 'Premiere Pro',
    hindi: 'कहानी वही जीतती है जो सही पल पर कटे, और जिसकी रफ़्तार दर्शक का दिल थाम ले।',
    assignment: 'Cut a 60-second music promo or teaser with J-cuts, beat-matched pacing, clean titles, and stereo audio mix.',
  },
  'Adobe After Effects': {
    iconName: 'After Effects',
    hindi: 'स्थिर तस्वीरों में भी जब जान भर जाए, तो हर फ़्रेम जादू की तरह बोलने लगता है।',
    assignment: 'Design an animated lyric video hook and motion-tracked title reveal exported as a high-bitrate reel.',
  },
  'DaVinci Resolve': {
    iconName: 'DaVinci Resolve',
    hindi: 'रंग सिर्फ़ सजावट नहीं होते, हर छाया और उजाला कहानी के मूड की भाषा बोलता है।',
    assignment: 'Grade raw log footage into two distinct looks: warm golden cinema and moody night contrast.',
  },
  'CapCut, Photoshop, Illustrator, Audition & Blender': {
    iconName: 'Photoshop',
    hindi: 'रंग, टाइप और फ़ोटो से ऐसा पोस्टर बनाना सीखें जिसमें सबसे ज़रूरी बात पहले दिखे।',
    assignment: 'Deliver a complete campaign pack: release poster (Ps), logo mark (Ai), cleaned audio (Au), reel cut (CapCut), and 3D title (Blender).',
  },
  // Film Making
  'Pre-Production & Direction': {
    iconName: 'Screenplay',
    hindi: 'कैमरा चलने से पहले ही कागज़ पर बन जाती है फ़िल्म, हर संवाद और हर ख़ामोशी के साथ।',
    assignment: 'Write a 3-page screenplay scene with shot division, storyboards, and a director’s visual mood board.',
  },
  'On-Set Production & Cinematography': {
    iconName: 'Cinematography',
    hindi: 'रोशनी का एक सही कोण और ठहरा हुआ फ़्रेम, हज़ार लफ़्ज़ों से गहरी कहानी कह देता है।',
    assignment: 'Shoot a dialogue scene using 3-point lighting, disciplined framing, and clean boom/lapel production sound.',
  },
  'Post-Production & Final Film': {
    iconName: 'Film Edit',
    hindi: 'अंतिम कट पर ही तय होती है फ़िल्म की धड़कन, जहाँ संगीत, आवाज़ और तस्वीर एक हो जाते हैं।',
    assignment: 'Edit, sound-design, color-grade, and export your final short film complete with opening credits.',
  },
  // OTT & Web Series
  'OTT Development & Writing': {
    iconName: 'Episodes',
    hindi: 'हर एपिसोड ऐसा हो कि दर्शक रुक न पाए, और हर किरदार अपना एक अलग जहां बसाए।',
    assignment: 'Create a series bible with logline, season arc, character profiles, and a gripping pilot episode outline.',
  },
  'Budgeting & Shooting': {
    iconName: 'Budgeting',
    hindi: 'सपने बड़े हों तो योजना भी उतनी ही पक्की होनी चाहिए, तभी सेट पर हर दिन इतिहास बनता है।',
    assignment: 'Prepare a realistic shooting schedule, call sheet, location plan, and line-item budget for one episode.',
  },
  'Post, Promo & Distribution': {
    iconName: 'OTT Delivery',
    hindi: 'अच्छी कहानी तब पूरी होती है जब वह सही ट्रेलर और सही मंच से दुनिया तक पहुँचे।',
    assignment: 'Cut a 45-second OTT trailer, design thumbnail artwork, and package final delivery specs for streaming.',
  },
  // Song Writing & Composition
  'Lyrics Across Genres': {
    iconName: 'Lyrics',
    hindi: 'अल्फ़ाज़ वही जो सीधे दिल में उतर जाएँ, चाहे गीत मोहब्बत का हो, दर्द का या जोश का।',
    assignment: 'Write two complete original songs: one melodic romantic verse-chorus and one high-energy rap or Punjabi hook.',
  },
  'Composition, Arrangement & Publishing': {
    iconName: 'Chords',
    hindi: 'एक मीठी-सी धुन जब सही सुरों से सजे, तो वही गीत ज़माने की जुबान पर चढ़ जाता है।',
    assignment: 'Compose a vocal melody with chord progression, structure sheet, and draft copyright/publishing metadata.',
  },
  // Practical Projects & Services
  'Practical Live Projects': {
    iconName: 'Music Video',
    hindi: 'किताबों से बाहर असली कैमरे और रोशनी के बीच, हर शॉट आपके हुनर की परीक्षा भी है और पहचान भी।',
    assignment: 'Complete at least two live crew shoots (music video, podcast, ad, or short film) from call time to final export.',
  },
  'Music Production Services': {
    iconName: 'Sound Design',
    hindi: 'साज़, आवाज़ और तकनीक का ऐसा संगम, जहाँ हर प्रोजेक्ट स्टूडियो की शान बन जाए।',
    assignment: 'Shadow a real client song session covering vocal comping, arrangement revisions, and final client master delivery.',
  },
  'Film & Video Production Services': {
    iconName: 'Ad Shoot',
    hindi: 'फ़्रेम से फ़्रेम तक सधा हुआ काम, जो हर विज्ञापन और हर कहानी को यादगार बना दे।',
    assignment: 'Deliver a client-ready mini reel pack including raw breakdown, edited cut, color grade, and vertical social cutdown.',
  },
};

function buildTopicDescription(topic, modName) {
  const t = topic.toLowerCase();
  if (t.includes('industry')) return `Understand real studio roles, royalty flows, independent labels, and how ${topic} works in today’s music and film business.`;
  if (t.includes('theory') || t.includes('chord') || t.includes('melody')) return `Build instinctive ears with scales, intervals, and emotion-driven progressions so your tracks feel musical on every listen.`;
  if (t.includes('rhythm') || t.includes('beat') || t.includes('drum')) return `Design tight grooves, swing, punchy percussion layers, and tempo shifts tailored for Bollywood, Punjabi, hip-hop, and folk.`;
  if (t.includes('daw') || t.includes('fl studio') || t.includes('logic') || t.includes('ableton') || t.includes('cubase') || t.includes('studio one') || t.includes('pro tools')) return `Configure templates, routing, MIDI workflow, automation, and fast keyboard shortcuts inside ${topic}.`;
  if (t.includes('vocal') || t.includes('mic') || t.includes('voice')) return `Master microphone choice, pop-filter distance, gain staging, headphone cue mixes, and natural vocal comping.`;
  if (t.includes('eq') || t.includes('compression') || t.includes('reverb') || t.includes('delay') || t.includes('stereo') || t.includes('mix') || t.includes('master')) return `Shape clarity, punch, width, and warm depth using professional signal chains that translate cleanly across phones and studio monitors.`;
  if (t.includes('harmonium') || t.includes('piano') || t.includes('guitar') || t.includes('tabla') || t.includes('flute')) return `Develop finger control, taal, breath/bellows balance, and live recording posture — included free alongside your production training.`;
  if (t.includes('script') || t.includes('story') || t.includes('screenplay') || t.includes('character')) return `Shape compelling conflict, memorable scenes, natural dialogue, and crisp visual beats ready for shooting.`;
  if (t.includes('cinema') || t.includes('camera') || t.includes('lighting') || t.includes('shot')) return `Frame intentional compositions, lenses, camera movement, and sculpted lighting that elevate emotional storytelling.`;
  if (t.includes('color') || t.includes('grade') || t.includes('davinci')) return `Balance exposure, skin tones, curves, and cinematic film emulation looks while keeping detail intact.`;
  if (t.includes('vfx') || t.includes('motion') || t.includes('after effects') || t.includes('blender') || t.includes('3d')) return `Create clean keyframing, masking, tracking, kinetic typography, and seamless visual effects inside ${modName}.`;
  if (t.includes('photoshop') || t.includes('illustrator') || t.includes('graphic') || t.includes('poster')) return `Pair Hindi and English typography, grids, contrast, and clean masks to design bold thumbnails, posters, and brand marks.`;
  if (t.includes('budget') || t.includes('schedule') || t.includes('planning') || t.includes('casting') || t.includes('location')) return `Organize crew roles, call sheets, locations, and realistic budgets so every shoot day stays sharp and on time.`;
  if (t.includes('lyric') || t.includes('hook') || t.includes('songwriting')) return `Craft catchy hook lines, meter, rhyme schemes, and emotional imagery that listeners remember after the very first play.`;
  if (t.includes('copyright') || t.includes('publish') || t.includes('release') || t.includes('distribution') || t.includes('delivery')) return `Prepare proper splits, metadata, registration basics, and platform-ready masters for safe commercial release.`;
  return `Deep hands-on studio practice covering ${topic} with live critique, real session files, and certified mentor feedback.`;
}

const params = new URLSearchParams(window.location.search);
const courseId = params.get('id') || 'music-production';
const course = COURSES.find((c) => c.id === courseId) || COURSES[0];

document.title = `${course.title} – GOD’S MUSIC MP3 Academy`;

const setText = (sel, val) => {
  const el = document.querySelector(sel);
  if (el) el.textContent = val;
};

setText('[data-c-badge]', `✦ ${course.badge} ✦`);
setText('[data-c-title]', course.title);
setText('[data-c-tagline]', course.tagline);
setText('[data-c-duration]', course.duration);
setText('[data-c-cert]', course.certification);
setText('[data-c-project]', course.finalProject);
setText('[data-c-access]', course.studioAccess);

const bgUrl = course.bgImage || course.image;
document.body.style.setProperty('--course-bg-url', `url("${bgUrl}")`);
const bgLayer = document.querySelector('[data-c-bg]');
if (bgLayer) {
  bgLayer.style.backgroundImage = `url("${bgUrl}")`;
}

const imgEl = document.querySelector('[data-c-image]');
if (imgEl) {
  imgEl.src = course.image;
  imgEl.alt = course.imageAlt;
}

const decorEl = document.querySelector('[data-c-decor]');
if (decorEl) {
  const isMusic = course.id === 'music-production' || course.id === 'song-writing';
  decorEl.src = isMusic ? 'images/decor/indian-instruments.png' : 'images/decor/cinema-gear.jpg';
  decorEl.classList.toggle('course-syllabus-decor--photo', !isMusic);
}

document.querySelectorAll('[data-course-enquire]').forEach((link) => {
  link.setAttribute('href', `index.html?course=${encodeURIComponent(course.title)}#admissions`);
});

const toolsEl = document.querySelector('[data-c-tools]');
if (toolsEl) {
  toolsEl.textContent = '';
  for (const t of course.tools) {
    const chip = document.createElement('div');
    chip.className = 'cs-tool-chip cs-tool-chip--rich cs-tool-chip--app';
    const iconWrap = document.createElement('span');
    iconWrap.className = 'cs-tool-app-icon';
    iconWrap.appendChild(createAppToolIcon(t.name, 34));
    const meta = document.createElement('span');
    meta.className = 'cs-tool-meta';
    const label = document.createElement('strong');
    label.textContent = t.name;
    meta.appendChild(label);
    chip.append(iconWrap, meta);
    toolsEl.appendChild(chip);
  }
}

const sectionsEl = document.querySelector('[data-c-sections]');
if (sectionsEl) {
  sectionsEl.textContent = '';
  course.sections.forEach((sec, sIdx) => {
    const enrich = MODULE_ENRICH[sec.name] || {};
    const block = document.createElement('article');
    block.className = 'course-mod-card course-mod-card--rich';
    block.style.setProperty('--stagger', String(sIdx));

    // Left warm honey/amber heritage panel
    const left = document.createElement('div');
    left.className = 'course-mod-left course-mod-left--panel';

    const iconHolder = document.createElement('div');
    iconHolder.className = 'course-mod-app-icon';
    iconHolder.appendChild(createAppToolIcon(enrich.iconName || course.tools[sIdx % course.tools.length]?.name || sec.name, 68));

    const step = document.createElement('span');
    step.className = 'course-mod-step';
    step.textContent = sec.step;

    const name = document.createElement('h3');
    name.textContent = sec.name;

    const role = document.createElement('p');
    role.className = 'course-mod-role';
    role.textContent = sec.role;

    const hindi = document.createElement('p');
    hindi.className = 'course-mod-hindi';
    hindi.setAttribute('lang', 'hi');
    hindi.textContent = enrich.hindi || 'हर हुनर की शुरुआत एक सच्ची लगन से होती है, और सही मार्गदर्शन उसे कला बना देता है।';

    left.append(iconHolder, step, name, role, hindi);

    // Right deep honey accordion list + Practical Assignment box
    const rightWrap = document.createElement('div');
    rightWrap.className = 'course-mod-right';

    const right = document.createElement('ul');
    right.className = 'course-topic-list';
    sec.items.forEach((item, i) => {
      const openByDefault = i < 4;
      const li = document.createElement('li');
      li.className = openByDefault ? 'course-topic-row is-open' : 'course-topic-row';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'course-topic-btn';
      btn.setAttribute('aria-expanded', String(openByDefault));
      const num = document.createElement('span');
      num.className = 'course-topic-num';
      num.textContent = String(i + 1).padStart(2, '0');
      const text = document.createElement('span');
      text.className = 'course-topic-title';
      text.textContent = item;
      const sign = document.createElement('span');
      sign.className = 'course-topic-sign';
      sign.textContent = openByDefault ? '−' : '+';
      btn.append(num, text, sign);
      btn.addEventListener('click', () => {
        const open = li.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(open));
        sign.textContent = open ? '−' : '+';
      });
      const detail = document.createElement('div');
      detail.className = 'course-topic-detail';
      const p = document.createElement('p');
      p.textContent = buildTopicDescription(item, sec.name);
      detail.appendChild(p);
      li.append(btn, detail);
      right.appendChild(li);
    });

    const assign = document.createElement('div');
    assign.className = 'course-assignment-box';
    const assignLabel = document.createElement('span');
    assignLabel.className = 'course-assignment-label';
    assignLabel.textContent = 'PRACTICAL ASSIGNMENT';
    const assignText = document.createElement('p');
    assignText.textContent = enrich.assignment || `Complete a hands-on studio deliverable demonstrating ${sec.name} reviewed by faculty.`;
    assign.append(assignLabel, assignText);

    rightWrap.append(right, assign);
    block.append(left, rightWrap);
    sectionsEl.appendChild(block);
  });
}

const othersEl = document.querySelector('[data-c-others]');
if (othersEl) {
  othersEl.textContent = '';
  for (const other of COURSES) {
    if (other.id === course.id) continue;
    const card = document.createElement('a');
    card.className = 'course-other-card';
    card.href = `course.html?id=${encodeURIComponent(other.id)}`;

    const thumb = document.createElement('div');
    thumb.className = 'course-other-thumb';
    const img = document.createElement('img');
    img.src = other.image;
    img.alt = other.imageAlt;
    img.loading = 'lazy';
    thumb.appendChild(img);

    const body = document.createElement('div');
    body.className = 'course-other-body';
    const badge = document.createElement('span');
    badge.className = 'course-meta-label';
    badge.textContent = other.duration;
    const h3 = document.createElement('h3');
    h3.textContent = other.title;
    const p = document.createElement('p');
    p.textContent = other.tagline;
    const arrow = document.createElement('span');
    arrow.className = 'course-other-cta';
    arrow.textContent = 'View course ↗';
    body.append(badge, h3, p, arrow);

    card.append(thumb, body);
    othersEl.appendChild(card);
  }
}

const yearEl = document.querySelector('[data-year]');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
