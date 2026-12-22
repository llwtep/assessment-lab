// Plays one assessment module from the ScreeningAgent repo inside the Lab shell (common.js): the engine runs here in the
// page, the drawing script draws each screen, the clock ends the test at its limit. The moves, the levels and the hiring
// manager's lines go into the result with the shell's feedback; the tester never sees them.
const TIME_UP = 'time_up';

/** One shell screen that holds the whole game, and the score the shell stores with the result. `skipEnd`: go straight on
 * to the feedback, for a module whose last screen says there is nothing more to do. */
export function moduleGame({ meta, engine, teller, look, skipEnd = false }) {
  const limit = meta.minutes * 60_000;
  const input = { gameId: meta.id, version: meta.version, language: 'ru', seed: 1 };

  const screen = {
    id: 'game',
    render(body, answer) {
      document.body.classList.add('playing');
      look.reset();
      const clock = Lab.el('p', { class: 'lab-clock' });
      const box = Lab.el('div');
      body.append(clock, box);
      input.language = Lab.lang();
      const t0 = Date.now();
      const moves = [];
      let step = engine.start(input);
      let timer = null;

      const refused = () => step.screen.data?.ui?.refuse || 'Этот ход сейчас сделать нельзя.';
      const show = (note = '') => look.draw(box, step.screen.data, { note, lang: 'ru', move, busy: () => false });
      const take = (m) => {
        const next = engine.play(input, step.state, m);
        if (!next.ok) return next;
        moves.push(m);
        step = next;
        return next;
      };
      const finish = () => {
        clearInterval(timer);
        clock.textContent = '';
        document.body.classList.remove('playing');
        answer({ moves });
        if (skipEnd) document.querySelector('.primary').click();
      };
      const timeUp = () => {
        if (step.end) return;
        take({ screenId: step.screen.id, choice: TIME_UP, atMs: limit });
        show();
        finish();
      };
      function move(choice, extra) {
        if (step.end) return false;
        const atMs = Date.now() - t0;
        if (atMs >= limit) return timeUp(), false;
        const next = take({ screenId: step.screen.id, ...(choice ? { choice } : {}), ...(extra || {}), atMs });
        if (!next.ok) return show(refused()), false;
        look.moved(choice, step.screen.data);
        show();
        if (step.end) finish();
        return true;
      }
      const tick = () => {
        const left = Math.max(0, limit - (Date.now() - t0));
        const s = Math.ceil(left / 1000);
        clock.textContent = Lab.tr(`Осталось ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
        if (left === 0) timeUp();
      };
      timer = setInterval(tick, 1000);
      tick();
      show();
    },
  };

  const score = (answers) => {
    const moves = (answers[0] && answers[0].a && answers[0].a.moves) || [];
    return {
      levels: Object.fromEntries(engine.read(input, moves).skills.map((s) => [s.skill, s.level])),
      card: teller({ ...input, language: 'ru' }, moves), // read by the author, whatever the tester's language
    };
  };

  return { screen, score };
}
