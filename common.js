// Shared shell for the assessment prototypes: intro, profile, test screens, feedback, export.
// No server: the tester copies the result and sends it. No names or contacts are asked.
const Lab = (() => {
  // Google Apps Script web app that stores results (collect.gs). Empty: nothing is sent, the tester copies the result.
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbwYSBGI_1ThYAAX5kvhptg_17CqgzbKEb-_KA6p4RkItzb05s0xV4wIfEPRtg_I7iPG_g/exec';

  // Translation. A test written in Russian may ship a dictionary per language (window.I18N[lang]: Russian text ->
  // translation; keys with {0}, {1} are templates). Every text that goes through el() is looked up; a sentence built
  // from pieces is matched as a template, or split into known pieces. Anything not found stays Russian and is listed
  // in Lab.missing(), so a run can be checked for gaps.
  const CYR = /[А-Яа-яЁё]/;
  const AND = { en: ' and ', uz: ' va ' };
  let lang = 'ru', dict = null, lower = new Map(), pats = [];
  const missed = new Set();
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const setLang = (l) => {
    lang = l;
    document.documentElement.lang = l;
    dict = l !== 'ru' && window.I18N && window.I18N[l] ? window.I18N[l] : null;
    lower = new Map(); pats = [];
    if (!dict) return;
    for (const [k, v] of Object.entries(dict)) {
      lower.set(k.toLowerCase(), v);
      if (!/\{\d\}/.test(k)) continue;
      const bits = k.split(/\{(\d)\}/);
      const order = bits.filter((_, i) => i % 2).map(Number);
      const re = new RegExp(`^${bits.map((b, i) => (i % 2 ? '([\\s\\S]*?)' : esc(b))).join('')}$`);
      pats.push([re, order, v, bits.filter((_, i) => !(i % 2)).join('').length]);
    }
    pats.sort((a, b) => b[3] - a[3]); // the most specific template first
  };
  const done = (t) => !CYR.test(t);
  const trCore = (s, depth) => {
    if (!CYR.test(s)) return s;
    if (dict[s] != null) return dict[s];
    const lo = lower.get(s.toLowerCase());
    if (lo != null) return s[0] === s[0].toLowerCase() ? lo[0].toLowerCase() + lo.slice(1) : lo;
    if (depth > 8) return null;
    for (const [re, order, out] of pats) {
      const g = s.match(re);
      if (!g) continue;
      const parts = order.map((_, i) => trSpaced(g[i + 1], depth + 1));
      if (parts.some((x) => x == null)) continue;
      return out.replace(/\{(\d)\}/g, (_, n) => parts[order.indexOf(Number(n))]);
    }
    let w = s.match(/^([«(„"])([\s\S]+)([»)“"])$/);
    if (w) { const t = trSpaced(w[2], depth + 1); if (t != null) return w[1] + t + w[3]; }
    w = s.match(/^([\s\S]+?)([.!?:,;…]+)$/);
    if (w) { const t = trSpaced(w[1], depth + 1); if (t != null) return t + w[2]; }
    w = s.match(/^([^\p{L}\s«(]+\s)([\s\S]+)$/u);
    if (w) { const t = trSpaced(w[2], depth + 1); if (t != null) return w[1] + t; }
    for (const sep of ['<br><br>', ' · ', '; ', ': ', '. ', ', ', ' и ', ' — ']) {
      // Sentences keep their end mark, so "X. «Y?» Z." finds the keys "X.", "«Y?»" and "Z.".
      const SENT = /(?<=[.!?…»])\s+/;
      if (sep === '. ' ? !SENT.test(s) : !s.includes(sep)) continue;
      const bits = sep === '. ' ? s.split(SENT) : s.split(sep), out = [];
      const glue = sep === '. ' ? ' ' : sep === ' и ' ? AND[lang] || sep : sep;
      for (let i = 0; i < bits.length;) {
        let j = bits.length - (i === 0 ? 1 : 0), t = null; // never the whole string again
        for (; j > i; j--) { t = trSpaced(bits.slice(i, j).join(sep === '. ' ? ' ' : sep), depth + 1); if (t != null) break; }
        if (t == null) { out.length = 0; break; }
        out.push(t); i = j;
      }
      if (out.length) return out.join(glue);
    }
    return null;
  };
  const trSpaced = (s, depth) => {
    const [, a, core, z] = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const t = trCore(core, depth);
    return t == null || !done(t) ? null : a + t + z;
  };
  const tr = (s) => {
    if (!dict || typeof s !== 'string' || !CYR.test(s)) return s;
    const t = trSpaced(s, 0);
    if (t == null) { missed.add(s); return s; }
    return lang === 'en' ? t.replace(/«/g, '“').replace(/»/g, '”') : t; // English quotes
  };
  const SHOWN = new Set(['title', 'placeholder', 'aria-label', 'alt']);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'on') for (const [ev, fn] of Object.entries(v)) n.addEventListener(ev, fn);
      else if (k === 'html') n.innerHTML = tr(v);
      else n.setAttribute(k, SHOWN.has(k) ? tr(v) : v);
    }
    for (const k of kids.flat()) if (k != null) n.append(typeof k === 'string' ? tr(k) : k);
    return n;
  };

  // Same rule as the game: each observation scores 0/1/2; fewer than two observations is "not seen".
  const level = (points, reached) => (reached < 2 ? null : 1 + Math.floor((4 * points) / (2 * reached)));

  // One row of 1..n buttons; calls pick(value).
  const scale = (n, lo, hi, pick) => {
    const row = el('div', { class: 'scale' });
    for (let i = 1; i <= n; i++) {
      const b = el('button', { type: 'button' }, String(i));
      b.onclick = () => { row.querySelectorAll('button').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); pick(i); };
      row.append(b);
    }
    return [row, el('div', { class: 'ends' }, el('span', {}, lo), el('span', {}, hi))];
  };

  const FEEDBACK = [
    ['clear', 'Насколько было понятно, что делать?', 'совсем непонятно', 'всё понятно'],
    ['pleasant', 'Насколько приятно было проходить?', 'неприятно', 'очень приятно'],
    ['realistic', 'Похоже ли это на настоящую работу?', 'не похоже', 'очень похоже'],
    ['showed', 'Смогли ли вы показать, на что способны?', 'нет', 'да, полностью'],
    ['fair', 'Честный ли это способ проверить кандидата?', 'нечестный', 'честный'],
    ['again', 'Если бы это был отбор на работу мечты, прошли бы вы такое ещё раз?', 'точно нет', 'точно да'],
  ];

  function start(cfg) {
    const main = document.querySelector('main');
    const mode = new URLSearchParams(location.search).get('mode') === 'expert' && cfg.expert ? 'expert' : 'candidate';
    const device = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'phone' : 'desktop';
    const id = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).toLowerCase();
    const langs = (cfg.langs || []).filter((l) => l === 'ru' || (window.I18N && window.I18N[l]));
    const asked = new URLSearchParams(location.search).get('lang');
    setLang(langs.includes(asked) ? asked : 'ru');
    const record = { id, test: cfg.id, v: cfg.version, mode, lang, date: new Date().toISOString().slice(0, 10), device, profile: {}, answers: [], feedback: {} };
    const screens = mode === 'expert' ? cfg.expert.screens : cfg.screens;
    const total = screens.length + 3;
    let step = 0;

    const page = (title, body, nextLabel, onNext, enabled = false) => {
      main.replaceChildren();
      main.append(el('div', { class: 'progress' }, el('div', { style: `width:${Math.round((100 * step) / total)}%` })));
      if (title) main.append(el('h1', {}, title));
      const next = el('button', { class: 'primary', type: 'button' }, nextLabel);
      next.disabled = !enabled;
      next.onclick = () => { step++; window.scrollTo(0, 0); onNext(); };
      main.append(...[body].flat(), next);
      return (ok) => { next.disabled = !ok; };
    };

    // Language names are written in their own language and never translated.
    const NAMES = { ru: 'Русский', uz: 'Oʻzbekcha', en: 'English' };
    const intro = () => {
      const text = mode === 'expert' ? cfg.expert.intro : cfg.intro;
      document.title = tr(cfg.title);
      record.lang = lang;
      const pick = langs.length > 1 ? [el('div', { class: 'langs', role: 'group', 'aria-label': 'Язык' }, ...langs.map((l) => {
        const b = el('button', { type: 'button', class: `opt${l === lang ? ' sel' : ''}`, lang: l, 'aria-pressed': String(l === lang) }, document.createTextNode(NAMES[l]));
        b.onclick = () => { setLang(l); intro(); };
        return b;
      }))] : [];
      page(cfg.title, [
        ...pick,
        el('div', { class: 'card', html: text }),
        el('div', { class: 'card muted' },
          `Это прототип, около ${mode === 'expert' ? cfg.expert.minutes : cfg.minutes} минут. Мы проверяем сам тест, а не вас.`, ' ',
          'Не спрашиваем имя и контакты.', ' ', ENDPOINT
            ? 'Ответы и короткий отзыв в конце сохранятся анонимно — только чтобы улучшить тест.'
            : 'В конце будет короткий опрос и результат, который вы сами отправите нам.'),
      ], 'Дальше', profile, true);
    };

    const profile = () => {
      const q = cfg.experience;
      let ready;
      const opts = q.options.map((o) => {
        const b = el('button', { type: 'button', class: 'opt' }, o);
        b.onclick = () => { opts.forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); record.profile.experience = o; ready(true); };
        return b;
      });
      // Before the test starts: say so, so nobody takes this question for the first move.
      ready = page('Перед началом', [...(q.note ? [el('div', { class: 'card' }, ...(([first, ...rest]) => [el('b', {}, first), rest.length ? ` ${rest.join(' ')}` : ''])(tr(q.note).split(/(?<=\.)\s/)))] : []), el('h2', {}, q.question), ...opts],
        q.note ? 'Начать игру →' : 'Дальше', () => runScreen(0));
    };

    const runScreen = (i) => {
      if (i >= screens.length) return feedback();
      const s = screens[i];
      const t0 = Date.now();
      let answer = null;
      const body = el('div');
      const ready = page(null, body, i === screens.length - 1 ? 'Завершить' : 'Дальше', () => {
        record.answers.push({ id: s.id, a: answer, sec: Math.round((Date.now() - t0) / 1000) });
        runScreen(i + 1);
      });
      s.render(body, (a) => { answer = a; ready(a != null); });
    };

    const feedback = () => {
      record.score = mode === 'expert' ? null : cfg.score(record.answers);
      const need = new Set(FEEDBACK.map((f) => f[0]));
      let ready;
      const parts = FEEDBACK.map(([key, q, lo, hi]) => [
        el('h2', {}, q),
        ...scale(5, lo, hi, (v) => { record.feedback[key] = v; need.delete(key); ready(need.size === 0); }),
      ]);
      const note = el('textarea', { placeholder: 'Что раздражало, было непонятно или понравилось? Без имён и контактов.' });
      ready = page('Пара вопросов о тесте', [...parts.flat(), el('h2', {}, 'Что бы вы изменили?'), note], 'Готово', () => {
        record.feedback.note = note.value.trim().slice(0, 1000);
        done();
      });
    };

    const done = () => {
      const json = JSON.stringify(record);
      try { localStorage.setItem(`lab:${cfg.id}:${Date.now()}`, json); } catch (_e) { /* private mode: copy is enough */ }
      const debrief = mode === 'candidate' && cfg.review ? [cfg.review(record.answers)] : [];
      if (ENDPOINT) {
        const status = el('div', { class: 'card' }, 'Сохраняем ответы…');
        main.replaceChildren(el('h1', {}, 'Спасибо!'), status, ...debrief);
        // text/plain keeps it a simple request (no CORS preflight); the reply is opaque, so a resolved fetch is success.
        fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: json, keepalive: true })
          .then(() => { status.textContent = tr('Ответы и отзыв сохранены анонимно. Спасибо за помощь!'); })
          .catch(() => { status.replaceWith(manual(json, 'Не получилось отправить (нет связи?). Скопируйте результат и отправьте тому, кто дал ссылку.')); });
        return;
      }
      main.replaceChildren(el('h1', {}, 'Спасибо!'), manual(json, 'Скопируйте результат и отправьте тому, кто дал ссылку. В нём только ответы, время по экранам и ваш отзыв.'), ...debrief);
    };

    const manual = (json, text) => {
      const pre = el('pre', { class: 'export' }, json);
      const copy = el('button', { type: 'button', class: 'opt' }, 'Скопировать результат');
      copy.onclick = async () => {
        try { await navigator.clipboard.writeText(json); copy.textContent = tr('Скопировано ✓'); }
        catch (_e) { getSelection().selectAllChildren(pre); copy.textContent = tr('Выделено: скопируйте вручную'); }
      };
      return el('div', {}, el('div', { class: 'card' }, text), copy, pre);
    };

    intro();
  }

  return { el, level, start, tr, lang: () => lang, missing: () => [...missed] };
})();
