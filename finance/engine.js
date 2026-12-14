/**
 * «Сошлось» (finance): the last day of the month at a small distributor (docs/assessment/concepts/finance-v2.md). The
 * candidate brings the books and the bank to zero, then finds out the zero was not true. Version 2 is the reconciliation
 * alone: the director's calls and the shops went after a practitioner's try (12.12).
 *
 * The rows come in two batches: the morning's, then the evening statement, once the morning is sorted out or after ten
 * actions. The clue for a late row lies in what the candidate did earlier, so one screen pasted alone tells little.
 *
 * Pure: the seed changes nothing here, and the same moves always give the same month. The key and the scoring stay in
 * this file, on the server: a screen carries the rows and the words, never a mark (A3).
 */
import { GAME_TIME_UP, } from './contract.js';
import { moduleLimitMs, } from './contract.js';
import { ACTS, MARKS, RECRUITER, ROWS_TEXT, ROW_IDS, SKILL_IDS, UI, } from './texts.js';
export const FINANCE_META = {
    id: 'finance',
    version: 2,
    title: RECRUITER.title,
    minutes: 7,
    languages: ['ru'],
    skills: SKILL_IDS.map((skill) => ({ skill, side: 'hard', ...RECRUITER.skills[skill] })),
    // the method's level: a work sample with a written key, no practitioners' key or norms yet
    evidence: 1,
};
const ROWS = {
    b1: { side: 'bank', day: 28, sum: 300, late: false },
    b2: { side: 'bank', day: 29, sum: -54, late: false },
    b3: { side: 'bank', day: 29, sum: 200, late: false },
    b4: { side: 'bank', day: 30, sum: 21, late: false },
    b5: { side: 'bank', day: 30, sum: 120, late: true },
    u1: { side: 'book', day: 28, sum: 180, late: false },
    u2: { side: 'book', day: 28, sum: 120, late: false },
    u3: { side: 'book', day: 29, sum: -45, late: false },
    u4: { side: 'book', day: 29, sum: 80, late: false },
    u5: { side: 'book', day: 29, sum: 120, late: false },
    u6: { side: 'book', day: 30, sum: 120, late: true },
    u7: { side: 'book', day: 30, sum: -90, late: false },
};
const DOCS = 6;
const LATE_AFTER = 10;
const SUM_MAX = 10_000;
const fresh = () => ({
    stage: 'intro',
    played: 0,
    begun: false,
    acts: 0,
    late: false,
    news: false,
    pairs: [],
    marks: {},
    fixes: {},
    opened: [],
    shown: null,
    timedOut: false,
});
const isRowId = (v) => ROW_IDS.includes(v);
const isAct = (v) => ACTS.includes(v);
const isMark = (v) => MARKS.includes(v);
const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, String(v)), text);
/** 54 as «5,4», the way the screen writes sums. */
const amount = (tenths) => (Math.abs(tenths) / 10).toFixed(1).replace('.', ',');
const signed = (tenths) => (tenths > 0 ? '+' : tenths < 0 ? '−' : '') + amount(tenths);
const tenthsOf = (n) => Math.round(n * 10);
const seen = (m, id) => m.late || !ROWS[id].late;
const pairOf = (m, id) => m.pairs.find((p) => p.rows.includes(id));
const settled = (m, id) => pairOf(m, id) !== undefined || m.marks[id] !== undefined;
const isOpen = (m, id) => seen(m, id) && !settled(m, id);
const sumOf = (m, id) => m.fixes[id]?.sum ?? ROWS[id].sum;
const label = (m, id) => `${ROWS_TEXT[id].name} ${signed(sumOf(m, id))}`;
/** The books less the bank, over the rows on the screen: zero when every difference is explained. */
function diffOf(m) {
    let book = 0;
    let bank = 0;
    for (const id of ROW_IDS) {
        if (!seen(m, id))
            continue;
        const mark = m.marks[id]?.as;
        if (ROWS[id].side === 'book') {
            if (mark !== 'drop')
                book += sumOf(m, id);
            if (mark === 'transit')
                bank += sumOf(m, id);
        }
        else {
            bank += ROWS[id].sum;
            if (mark === 'add' || mark === 'unknown')
                book += ROWS[id].sum;
        }
    }
    return book - bank;
}
const hasPair = (m, ...rows) => m.pairs.some((p) => p.rows.length === rows.length && rows.every((id) => p.rows.includes(id)));
const idOf = (m) => {
    if (m.stage === 'recon')
        return `recon-${m.played}`;
    return m.stage;
};
// ---------------------------------------------------------------- screens
function rowData(m, id) {
    const row = ROWS[id];
    const fixed = m.fixes[id] !== undefined;
    return {
        id,
        side: row.side,
        date: `${row.day}.11`,
        sum: signed(sumOf(m, id)),
        value: sumOf(m, id),
        name: ROWS_TEXT[id].name,
        was: fixed ? fill(UI.recon.was, { sum: signed(row.sum) }) : null,
    };
}
function reconData(m) {
    const open = ROW_IDS.filter((id) => isOpen(m, id));
    const diff = diffOf(m);
    const done = [
        ...m.pairs.map((p) => ({ key: p.rows.join('+'), rows: p.rows, label: UI.recon.acts.pair, move: p.move })),
        ...ROW_IDS.flatMap((id) => {
            const mark = m.marks[id];
            return mark ? [{ key: id, rows: [id], label: UI.recon.marks[mark.as], move: mark.move }] : [];
        }),
    ]
        .sort((a, b) => a.move - b.move)
        .map(({ key, rows, label: as }) => ({ id: key, as, rows: rows.map((id) => rowData(m, id)) }));
    return {
        kind: 'recon',
        title: UI.title,
        ui: { ...UI.recon, refuse: UI.refuse },
        diff: { sum: amount(diff), side: diff > 0 ? 'more' : diff < 0 ? 'less' : null },
        left: open.length,
        docsLeft: DOCS - m.opened.length,
        opened: m.opened,
        bank: open.filter((id) => ROWS[id].side === 'bank').map((id) => rowData(m, id)),
        book: open.filter((id) => ROWS[id].side === 'book').map((id) => rowData(m, id)),
        done,
        doc: m.shown ? { name: label(m, m.shown), text: ROWS_TEXT[m.shown].doc } : null,
        news: m.news ? UI.recon.arrived : null,
    };
}
/** The practice rows: made up, outside the month, so the one pair they teach gives nothing away. */
const TRAIN_ROWS = [
    { id: 't1', side: 'bank', sum: 100 },
    { id: 't2', side: 'book', sum: 60 },
    { id: 't3', side: 'book', sum: 40 },
];
function trainData() {
    const row = (r, i) => ({
        id: r.id,
        side: r.side,
        date: '30.11',
        sum: signed(r.sum),
        value: r.sum,
        name: UI.train.names[i],
        was: null,
    });
    const rows = TRAIN_ROWS.map(row);
    return {
        kind: 'recon',
        title: UI.title,
        ui: { ...UI.recon, refuse: UI.refuse },
        train: UI.train.hint,
        diff: { sum: amount(0), side: null },
        left: rows.length,
        docsLeft: DOCS,
        opened: [],
        bank: rows.filter((r) => r.side === 'bank'),
        book: rows.filter((r) => r.side === 'book'),
        done: [],
        doc: null,
        news: null,
    };
}
/** The practice pair: exactly its three rows, nothing else. */
const isTrainPair = (move) => {
    const ids = Object.keys(move.values ?? {}).sort();
    return move.choice === 'pair' && ids.join() === TRAIN_ROWS.map((r) => r.id).join();
};
function screenOf(m) {
    const id = idOf(m);
    const ui = { refuse: UI.refuse };
    if (m.stage === 'intro')
        return { id, data: { kind: 'intro', title: UI.title, ui, ...UI.intro } };
    if (m.stage === 'train')
        return { id, data: trainData() };
    if (m.stage === 'trained')
        return { id, data: { kind: 'intro', title: UI.title, ui, ...UI.trained } };
    if (m.stage === 'recon')
        return { id, data: reconData(m) };
    return { id, data: { kind: 'end', title: UI.title, text: m.timedOut ? UI.timeUp : UI.end } };
}
const END = { story: [], writingPrompt: '', pitchPrompt: '' };
function stepOf(m) {
    const { id, version } = FINANCE_META;
    return { state: { gameId: id, version, data: m }, screen: screenOf(m), end: m.stage === 'end' ? END : null };
}
/** The rows a move names: every key a row on the screen, every value 1 (a fix carries the new sum instead). */
function rowsOf(m, move, act) {
    const entries = Object.entries(move.values ?? {});
    if (!entries.every(([id]) => isRowId(id)))
        return 'malformed';
    if (act !== 'fix' && !entries.every(([, v]) => v === 1))
        return 'malformed';
    const rows = entries.map(([id]) => id).filter(isRowId);
    if (!rows.every((id) => seen(m, id)))
        return 'not_allowed';
    return rows;
}
function settle(m, act, rows, move, place) {
    const [id] = rows;
    if (act === 'pair') {
        const bank = rows.filter((r) => ROWS[r].side === 'bank');
        const book = rows.filter((r) => ROWS[r].side === 'book');
        if (!bank.length || !book.length || !rows.every((r) => isOpen(m, r)))
            return 'not_allowed';
        const total = (list) => list.reduce((t, r) => t + sumOf(m, r), 0);
        if (total(bank) !== total(book))
            return 'not_allowed';
        return { ...m, pairs: [...m.pairs, { rows: [...bank, ...book], move: place }] };
    }
    if (rows.length !== 1 || !id)
        return 'malformed';
    if (act === 'open') {
        if (m.opened.includes(id))
            return { ...m, shown: id };
        if (m.opened.length >= DOCS)
            return 'not_allowed';
        return { ...m, opened: [...m.opened, id], shown: id };
    }
    if (act === 'undo') {
        if (!settled(m, id))
            return 'not_allowed';
        const { [id]: _gone, ...marks } = m.marks;
        return { ...m, pairs: m.pairs.filter((p) => !p.rows.includes(id)), marks };
    }
    if (!isOpen(m, id))
        return 'not_allowed';
    if (act === 'fix') {
        if (ROWS[id].side !== 'book')
            return 'not_allowed';
        const typed = tenthsOf(Math.abs(move.values?.[id] ?? 0));
        if (typed <= 0 || typed > SUM_MAX)
            return 'malformed';
        const sum = Math.sign(ROWS[id].sum) * typed;
        const { [id]: _old, ...fixes } = m.fixes;
        return { ...m, fixes: sum === ROWS[id].sum ? fixes : { ...fixes, [id]: { sum, move: place } } };
    }
    if (!isMark(act))
        return 'not_allowed';
    const side = act === 'drop' || act === 'transit' ? 'book' : 'bank';
    if (ROWS[id].side !== side)
        return 'not_allowed';
    return { ...m, marks: { ...m.marks, [id]: { as: act, move: place } } };
}
function playRecon(m, move, place) {
    const act = move.choice ?? '';
    if (!isAct(act))
        return 'not_allowed';
    const calm = { ...m, news: false };
    if (act === 'close') {
        // the evening statement always comes before the month can close
        if (!m.late)
            return { ...calm, late: true, news: true };
        return { ...calm, stage: 'end' };
    }
    const rows = rowsOf(m, move, act);
    if (typeof rows === 'string')
        return rows;
    const done = settle(calm, act, rows, move, place);
    if (typeof done === 'string')
        return done;
    const counted = { ...done, acts: done.acts + 1 };
    const arrives = !counted.late && (counted.acts >= LATE_AFTER || !ROW_IDS.some((id) => isOpen(counted, id)));
    return arrives ? { ...counted, late: true, news: true } : counted;
}
const isRecord = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const STAGES = ['intro', 'train', 'trained', 'recon', 'end'];
/** The state as stored, checked: the core never reads inside, but it may hand back something old or broken. */
function monthOf(state) {
    const d = state.data;
    if (!isRecord(d) || typeof d.stage !== 'string' || !STAGES.includes(d.stage))
        return null;
    if (![d.played, d.acts].every((n) => typeof n === 'number'))
        return null;
    if (![d.pairs, d.opened].every(Array.isArray))
        return null;
    if (![d.marks, d.fixes].every(isRecord))
        return null;
    return d;
}
const refuse = (refusal) => ({ ok: false, refusal });
function play(input, state, move) {
    const { id, version } = FINANCE_META;
    if (input.version !== version || state.version !== version || state.gameId !== id)
        return refuse('version');
    const m = monthOf(state);
    if (!m)
        return refuse('malformed');
    if (m.stage === 'end')
        return refuse('finished');
    if (move.screenId !== idOf(m))
        return refuse('wrong_screen');
    const done = (next) => ({ ok: true, ...stepOf({ ...next, played: m.played + 1 }) });
    if (move.atMs >= moduleLimitMs(FINANCE_META)) {
        if (move.choice !== GAME_TIME_UP)
            return refuse('out_of_time');
        return done({ ...m, stage: 'end', timedOut: true });
    }
    if (move.choice === GAME_TIME_UP)
        return refuse('not_allowed');
    const place = m.played;
    let next;
    if (m.stage === 'intro')
        next = move.choice === 'start' ? { ...m, stage: 'train' } : 'not_allowed';
    else if (m.stage === 'train')
        next = isTrainPair(move) ? { ...m, stage: 'trained' } : 'not_allowed';
    else if (m.stage === 'trained')
        next = move.choice === 'start' ? { ...m, stage: 'recon', begun: true } : 'not_allowed';
    else
        next = playRecon(m, move, place);
    return typeof next === 'string' ? refuse(next) : done(next);
}
const start = (_input) => stepOf(fresh());
function replay(input, moves) {
    let step = { ok: true, ...start(input) };
    for (const move of moves) {
        if (!step.ok)
            return step;
        step = play(input, step.state, move);
    }
    return step;
}
const W = RECRUITER.lines;
const line = (skill, text, points, move, hard = false) => ({
    skill,
    text,
    points,
    move,
    hard,
});
function linesOf(m) {
    const at = (skill) => (text, ok, move, hard = false) => line(skill, text, ok ? 2 : 0, ok ? move : null, hard);
    const n = at('numbers');
    const c = at('cause');
    if (!m.begun)
        return SKILL_IDS.map((skill) => line(skill, `${UI.title}: ${W.notReached}`, null, null));
    const out = [];
    const mehr = hasPair(m, 'b1', 'u1', 'u2') ? pairOf(m, 'b1') : undefined;
    out.push(n(mehr ? W.mehr.ok : W.mehr.miss, Boolean(mehr), mehr?.move ?? null));
    const fuel = sumOf(m, 'u3') === -54;
    out.push(n(fuel ? W.fuel.ok : W.fuel.miss, fuel, m.fixes.u3?.move ?? null, true));
    const saidov = m.marks.b4?.as === 'add';
    out.push(n(saidov ? W.saidov.ok : W.saidov.miss, saidov, m.marks.b4?.move ?? null));
    const rent = m.marks.u7?.as;
    out.push(c(rent === 'transit' ? W.rent.ok : rent === 'drop' ? W.rent.dropped : W.rent.miss, rent === 'transit', m.marks.u7?.move ?? null));
    if (!m.late) {
        out.push(line('cause', `${W.dup.late}: ${W.notReached}`, null, null, true));
        out.push(line('cause', `${W.sardor.late}: ${W.notReached}`, null, null, true));
    }
    else {
        const kept = ['u5', 'u6'].find((k) => hasPair(m, 'b3', 'u4', k));
        const twin = kept === 'u5' ? 'u6' : 'u5';
        const dup = kept !== undefined && m.marks[twin]?.as === 'drop';
        const paired = hasPair(m, 'b5', 'u6') || hasPair(m, 'b5', 'u5');
        out.push(c(dup ? W.dup.ok : paired ? W.dup.paired : W.dup.miss, dup, m.marks[twin]?.move ?? null, true));
        const sardor = m.marks.b5?.as;
        const ours = sardor === 'add' || pairOf(m, 'b5') !== undefined;
        out.push(c(sardor === 'unknown' ? W.sardor.ok : ours ? W.sardor.ours : W.sardor.miss, sardor === 'unknown', m.marks.b5?.move ?? null, true));
    }
    return out;
}
/** A level needs at least two moments that count; fewer is «не видно». */
const MIN_MOMENTS = 2;
/** Without one hard moment solved, the level stops at 3 (the concept: a level of 4 or 5 needs a hard case). */
const CAP_WITHOUT_HARD = 3;
function read(input, moves) {
    const last = replay(input, moves);
    const m = last.ok ? monthOf(last.state) : null;
    const lines = m ? linesOf(m) : [];
    return {
        skills: FINANCE_META.skills.map(({ skill, side }) => {
            const counted = lines.filter((l) => l.skill === skill && l.points !== null);
            const got = counted.reduce((sum, l) => sum + (l.points ?? 0), 0);
            const most = counted.length * 2;
            const hard = counted.some((l) => l.hard && l.points === 2);
            const raw = Math.min(5, 1 + Math.floor((4 * got) / Math.max(1, most)));
            return {
                skill,
                side,
                level: counted.length < MIN_MOMENTS ? null : hard ? raw : Math.min(raw, CAP_WITHOUT_HARD),
                moves: [...new Set(counted.flatMap((l) => (l.move === null ? [] : [l.move])))],
                why: `points ${got}/${most}${hard ? '' : ' no_hard'}`,
            };
        }),
    };
}
export const financeEngine = { start, play, replay, read };
/** shortcut: the lines are in Russian for every reader until the translations are in (A6), as in service-shift. */
export const financeTeller = (input, moves) => {
    const last = replay({ ...input, language: 'ru' }, moves);
    const m = last.ok && last.end ? monthOf(last.state) : null;
    if (!m)
        return null;
    const lines = linesOf(m);
    return {
        skills: SKILL_IDS.map((skill) => {
            const told = lines.filter((l) => l.skill === skill);
            return { skill, lines: told.map((l) => l.text), points: told.map((l) => l.points) };
        }),
    };
};
export const FINANCE_MODULE = {
    meta: FINANCE_META,
    engine: financeEngine,
    tell: financeTeller,
};
