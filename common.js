// Shared shell for the assessment prototypes: intro, profile, test screens, feedback, export.
// No server: the tester copies the result and sends it. No names or contacts are asked.
const Lab = (() => {
  // Google Apps Script web app that stores results (collect.gs). Empty: nothing is sent, the tester copies the result.
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbwYSBGI_1ThYAAX5kvhptg_17CqgzbKEb-_KA6p4RkItzb05s0xV4wIfEPRtg_I7iPG_g/exec';
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'on') for (const [ev, fn] of Object.entries(v)) n.addEventListener(ev, fn);
      else if (k === 'html') n.innerHTML = v;
      else n.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k != null) n.append(k);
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
    ['showed', 'Смог(ла) ли ты показать, на что способен(на)?', 'нет', 'да, полностью'],
    ['fair', 'Честный ли это способ проверить кандидата?', 'нечестный', 'честный'],
    ['again', 'Если бы это был отбор на работу мечты, прошёл(ла) бы такое ещё раз?', 'точно нет', 'точно да'],
  ];

  function start(cfg) {
    const main = document.querySelector('main');
    const mode = new URLSearchParams(location.search).get('mode') === 'expert' && cfg.expert ? 'expert' : 'candidate';
    const device = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'phone' : 'desktop';
    const id = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).toLowerCase();
    const record = { id, test: cfg.id, v: cfg.version, mode, date: new Date().toISOString().slice(0, 10), device, profile: {}, answers: [], feedback: {} };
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

    const intro = () => {
      const text = mode === 'expert' ? cfg.expert.intro : cfg.intro;
      page(cfg.title, [
        el('div', { class: 'card', html: text }),
        el('div', { class: 'card muted', html:
          `Это прототип, около ${mode === 'expert' ? cfg.expert.minutes : cfg.minutes} минут. Мы проверяем сам тест, а не тебя. ` +
          'Не спрашиваем имя и контакты. ' + (ENDPOINT
            ? 'Ответы и короткий отзыв в конце сохранятся анонимно — только чтобы улучшить тест.'
            : 'В конце будет короткий опрос и результат, который ты сам(а) отправишь нам.') }),
      ], 'Начать', profile, true);
    };

    const profile = () => {
      const q = cfg.experience;
      let ready;
      const opts = q.options.map((o) => {
        const b = el('button', { type: 'button', class: 'opt' }, o);
        b.onclick = () => { opts.forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); record.profile.experience = o; ready(true); };
        return b;
      });
      ready = page(null, [el('h2', {}, q.question), ...opts], 'Дальше', () => runScreen(0));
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
      ready = page('Пара вопросов о тесте', [...parts.flat(), el('h2', {}, 'Что бы ты изменил(а)?'), note], 'Готово', () => {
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
          .then(() => { status.textContent = 'Ответы и отзыв сохранены анонимно. Спасибо, что помог(ла)!'; })
          .catch(() => { status.replaceWith(manual(json, 'Не получилось отправить (нет связи?). Скопируй результат и отправь тому, кто дал ссылку.')); });
        return;
      }
      main.replaceChildren(el('h1', {}, 'Спасибо!'), manual(json, 'Скопируй результат и отправь тому, кто дал ссылку. В нём только ответы, время по экранам и твой отзыв.'), ...debrief);
    };

    const manual = (json, text) => {
      const pre = el('pre', { class: 'export' }, json);
      const copy = el('button', { type: 'button', class: 'opt' }, 'Скопировать результат');
      copy.onclick = async () => {
        try { await navigator.clipboard.writeText(json); copy.textContent = 'Скопировано ✓'; }
        catch (_e) { getSelection().selectAllChildren(pre); copy.textContent = 'Выделено: скопируй вручную'; }
      };
      return el('div', {}, el('div', { class: 'card' }, text), copy, pre);
    };

    intro();
  }

  return { el, level, start };
})();
