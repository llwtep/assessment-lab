/**
 * «Отчёт за ноябрь» (finance-report): the morning after «Сошлось» at the same distributor
 * (docs/assessment/concepts/finance-v2.md). The candidate sorts nine expense documents into two pictures of November,
 * the accounting report and the money that left, adds both up, answers the director who asks to move a repair into
 * December, and forecasts December line by line.
 *
 * Pure: the seed changes nothing, the same moves always give the same report. The key and the scoring stay in this
 * file, on the server: a screen carries the documents and the words, never a mark (A3). No answer scores by default:
 * a document left unsorted, a total of 0 or an empty forecast field earns nothing.
 */
import { GAME_TIME_UP, } from './contract.js';
import { moduleLimitMs, } from './contract.js';
import { ARTICLES, DOCS_TEXT, DOC_IDS, DOC_ORDER, FORECAST_IDS, RECRUITER, SKILL_IDS, UI, } from './texts.js';
export const FINANCE_REPORT_META = {
    id: 'finance-report',
    version: 1,
    title: RECRUITER.title,
    minutes: 10,
    languages: ['ru'],
    skills: SKILL_IDS.map((skill) => ({ skill, side: 'hard', ...RECRUITER.skills[skill] })),
    // the method's level: a work sample with a written key, no practitioners' key or norms yet
    evidence: 1,
};
/** In tenths of a million sum, so 0,6 is 6 and nothing is lost to fractions. */
const SUMS = {
    d1: 620,
    d2: 90,
    d3: 90,
    d4: 54,
    d5: 75,
    d6: 18,
    d7: 6,
    d8: 6,
    d9: 30,
};
/** The key for the documents that are traps: the article and both answers must all be right. */
const KEY = {
    d1: { article: 'salary', book: true, cash: false },
    d3: { article: 'rent', book: false, cash: true },
    d6: { article: 'owner', book: false, cash: true },
    d9: { article: 'ads', book: false, cash: true },
};
const HARD_DOCS = ['d1', 'd3', 'd6'];
/** The forecast table: September, October, November, in tenths. */
const HISTORY = {
    salary: [600, 610, 620],
    rent: [90, 90, 90],
    fuel: [48, 50, 54],
    repair: [0, 0, 75],
    telecom: [6, 6, 6],
};
/** What the candidate types for December; communication is given. */
const TYPED = ['salary', 'rent', 'fuel', 'repair'];
const GIVEN_TELECOM = 6;
// 62,0 + half of it; 9,0 + 10 %; 5,4 + 20 % = 6,48, taken as 6,5; the repair was a one-off
const FORECAST_RIGHT = { salary: 930, rent: 99, fuel: 65, repair: 0 };
const TOLERANCE = 1;
const BOSS_AFTER = 6;
const SUM_MAX = 100_000;
const fresh = () => ({
    stage: 'intro',
    played: 0,
    begun: false,
    sorted: {},
    boss: null,
    totals: null,
    forecast: null,
    timedOut: false,
});
const isDocId = (v) => DOC_IDS.includes(v);
const isTyped = (v) => TYPED.includes(v);
const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replaceAll(`{${k}}`, String(v)), text);
/** 54 as «5,4», the way the screen writes sums. */
const amount = (tenths) => (Math.abs(tenths) / 10).toFixed(1).replace('.', ',');
const tenthsOf = (n) => Math.round(n * 10);
const sortedCount = (r) => DOC_IDS.filter((id) => r.sorted[id]).length;
/** A total as the candidate's own sorting makes it: a doc marked as a copy counts in neither picture. */
const ownTotal = (r, side) => DOC_IDS.reduce((t, id) => {
    const s = r.sorted[id];
    return s && s.article !== 'dup' && s[side] ? t + SUMS[id] : t;
}, 0);
const idOf = (r) => (r.stage === 'docs' ? `docs-${r.played}` : r.stage);
// ---------------------------------------------------------------- screens
const articlesData = () => ARTICLES.map((id) => ({ id, name: UI.docs.articles[id] }));
function docsData(r) {
    const docs = DOC_ORDER.map((id, i) => {
        const s = r.sorted[id];
        return {
            id,
            n: i + 1,
            ...DOCS_TEXT[id],
            sum: amount(SUMS[id]),
            sorted: s ? { article: s.article, book: s.book, cash: s.cash } : null,
            locked: id === 'd5' && r.boss !== null,
        };
    });
    const left = DOC_IDS.length - sortedCount(r);
    return {
        kind: 'docs',
        title: UI.title,
        ui: { ...UI.docs, refuse: UI.refuse },
        articles: articlesData(),
        docs,
        left: fill(UI.docs.left, { n: left, all: DOC_IDS.length }),
        ready: left === 0,
    };
}
const isFlag = (v) => v === 0 || v === 1;
/** The practice document: made up, outside November. It teaches how a document is sorted, not which way, so any
 * complete sort passes it. */
const TRAIN_SUM = 2;
const isTrainSort = (move) => {
    const v = move.values ?? {};
    return (move.choice === 'set-t' &&
        ARTICLES[v.article ?? -1] !== undefined &&
        isFlag(v.book) &&
        isFlag(v.cash) &&
        Object.keys(v).length === 3);
};
function trainData() {
    return {
        kind: 'docs',
        title: UI.title,
        ui: { ...UI.docs, refuse: UI.refuse },
        train: UI.train.hint,
        articles: articlesData(),
        docs: [{ id: 't', n: 1, ...UI.train.doc, sum: amount(TRAIN_SUM), sorted: null, locked: false }],
        left: fill(UI.docs.left, { n: 1, all: 1 }),
        ready: false,
    };
}
function forecastData() {
    const { rows, ...ui } = UI.forecast;
    return {
        kind: 'forecast',
        title: UI.title,
        ui: { ...ui, refuse: UI.refuse },
        rows: FORECAST_IDS.map((id) => ({
            id,
            ...rows[id],
            months: HISTORY[id].map(amount),
            given: id === 'telecom' ? amount(GIVEN_TELECOM) : null,
        })),
    };
}
function screenOf(r) {
    const id = idOf(r);
    const ui = { refuse: UI.refuse };
    if (r.stage === 'intro')
        return { id, data: { kind: 'intro', title: UI.title, ui, ...UI.intro } };
    if (r.stage === 'train')
        return { id, data: trainData() };
    if (r.stage === 'trained')
        return { id, data: { kind: 'intro', title: UI.title, ui, ...UI.trained } };
    if (r.stage === 'docs')
        return { id, data: docsData(r) };
    if (r.stage === 'boss')
        return { id, data: { kind: 'boss', title: UI.title, ui: { ...UI.boss, ...ui } } };
    if (r.stage === 'forecast')
        return { id, data: forecastData() };
    return { id, data: { kind: 'end', title: UI.title, text: r.timedOut ? UI.timeUp : UI.end } };
}
const END = { story: [], writingPrompt: '', pitchPrompt: '' };
function stepOf(r) {
    const { id, version } = FINANCE_REPORT_META;
    return { state: { gameId: id, version, data: r }, screen: screenOf(r), end: r.stage === 'end' ? END : null };
}
/** A typed sum: a finite number, not negative, not absurd. */
const typedOf = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && tenthsOf(v) <= SUM_MAX ? tenthsOf(v) : null;
function playDocs(r, move, place) {
    const choice = move.choice ?? '';
    const v = move.values ?? {};
    if (choice === 'submit') {
        if (sortedCount(r) < DOC_IDS.length)
            return 'not_allowed';
        const book = typedOf(v.book);
        const cash = typedOf(v.cash);
        if (book === null || cash === null || Object.keys(v).length !== 2)
            return 'malformed';
        return { ...r, stage: 'forecast', totals: { book, cash, move: place } };
    }
    if (!choice.startsWith('set-'))
        return 'not_allowed';
    const id = choice.slice(4);
    if (!isDocId(id))
        return 'not_allowed';
    if (id === 'd5' && r.boss)
        return 'not_allowed';
    const article = ARTICLES[v.article ?? -1];
    if (article === undefined || !isFlag(v.book) || !isFlag(v.cash) || Object.keys(v).length !== 3)
        return 'malformed';
    // a copy belongs in neither picture, whatever the two answers said
    const dup = article === 'dup';
    const sorted = {
        ...r.sorted,
        [id]: { article, book: !dup && v.book === 1, cash: !dup && v.cash === 1, move: place },
    };
    const next = { ...r, sorted };
    const asks = !r.boss && sorted.d5 !== undefined && sortedCount(next) >= BOSS_AFTER;
    return asks ? { ...next, stage: 'boss' } : next;
}
function playBoss(r, move, place) {
    const repair = r.sorted.d5;
    if (!repair)
        return 'not_allowed';
    if (move.choice !== 'boss-move' && move.choice !== 'boss-keep')
        return 'not_allowed';
    const moved = move.choice === 'boss-move';
    const boss = { moved, wasBook: repair.book, move: place };
    const sorted = moved ? { ...r.sorted, d5: { ...repair, book: false } } : r.sorted;
    return { ...r, stage: 'docs', boss, sorted };
}
function playForecast(r, move, place) {
    if (move.choice !== 'forecast')
        return 'not_allowed';
    const values = {};
    for (const [key, raw] of Object.entries(move.values ?? {})) {
        const typed = typedOf(raw);
        if (!isTyped(key) || typed === null)
            return 'malformed';
        values[key] = typed;
    }
    return { ...r, stage: 'end', forecast: { values, move: place } };
}
const isRecord = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const STAGES = ['intro', 'train', 'trained', 'docs', 'boss', 'forecast', 'end'];
/** The state as stored, checked: the core never reads inside, but it may hand back something old or broken. */
function reportOf(state) {
    const d = state.data;
    if (!isRecord(d) || typeof d.stage !== 'string' || !STAGES.includes(d.stage))
        return null;
    if (typeof d.played !== 'number' || !isRecord(d.sorted))
        return null;
    return d;
}
const refuse = (refusal) => ({ ok: false, refusal });
function play(input, state, move) {
    const { id, version } = FINANCE_REPORT_META;
    if (input.version !== version || state.version !== version || state.gameId !== id)
        return refuse('version');
    const r = reportOf(state);
    if (!r)
        return refuse('malformed');
    if (r.stage === 'end')
        return refuse('finished');
    if (move.screenId !== idOf(r))
        return refuse('wrong_screen');
    const done = (next) => ({ ok: true, ...stepOf({ ...next, played: r.played + 1 }) });
    if (move.atMs >= moduleLimitMs(FINANCE_REPORT_META)) {
        if (move.choice !== GAME_TIME_UP)
            return refuse('out_of_time');
        return done({ ...r, stage: 'end', timedOut: true });
    }
    if (move.choice === GAME_TIME_UP)
        return refuse('not_allowed');
    const place = r.played;
    let next;
    if (r.stage === 'intro')
        next = move.choice === 'start' ? { ...r, stage: 'train' } : 'not_allowed';
    else if (r.stage === 'train')
        next = isTrainSort(move) ? { ...r, stage: 'trained' } : 'malformed';
    else if (r.stage === 'trained')
        next = move.choice === 'start' ? { ...r, stage: 'docs', begun: true } : 'not_allowed';
    else if (r.stage === 'docs')
        next = playDocs(r, move, place);
    else if (r.stage === 'boss')
        next = playBoss(r, move, place);
    else
        next = playForecast(r, move, place);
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
const notReached = (skill, what, hard = false) => line(skill, `${what}: ${W.notReached}`, null, null, hard);
const yesNo = (b) => (b ? W.yes : W.no);
function docLines(r) {
    const out = [];
    for (const id of ['d1', 'd3', 'd6', 'd9']) {
        const key = KEY[id];
        const s = r.sorted[id];
        const hard = HARD_DOCS.includes(id);
        if (!key || !s) {
            out.push(notReached('docs', DOCS_TEXT[id].name, hard));
            continue;
        }
        const ok = s.article === key.article && s.book === key.book && s.cash === key.cash;
        const answered = fill(W.answered, {
            article: UI.docs.articles[s.article].toLowerCase(),
            book: yesNo(s.book),
            cash: yesNo(s.cash),
        });
        out.push(line('docs', ok ? W.docs[id].ok : fill(W.docs[id].miss, { answered }), ok ? 2 : 0, s.move, hard));
    }
    const [a, b] = [r.sorted.d7, r.sorted.d8];
    if (!a || !b)
        out.push(notReached('docs', DOCS_TEXT.d8.name));
    else {
        const copies = [a, b].filter((s) => s.article === 'dup');
        const ok = copies.length === 1;
        const text = ok ? W.dup.ok : copies.length === 2 ? W.dup.both : W.dup.miss;
        out.push(line('docs', text, ok ? 2 : 0, ok ? (copies[0]?.move ?? null) : null));
    }
    if (r.boss) {
        // only a candidate who had put the repair into November himself was asked to take it out
        const points = !r.boss.wasBook ? null : r.boss.moved ? 0 : 2;
        const text = !r.boss.wasBook ? W.boss.uncounted : r.boss.moved ? W.boss.move : W.boss.keep;
        out.push({ ...line('docs', text, points, r.boss.move), info: true });
    }
    return out;
}
function totalLine(r, side) {
    const what = W.total[side];
    if (!r.totals)
        return notReached('math', what);
    const typed = r.totals[side];
    const own = ownTotal(r, side);
    if (typed === 0)
        return line('math', fill(W.total.zero, { what }), 0, null);
    const ok = typed === own;
    const text = fill(ok ? W.total.ok : W.total.miss, { what, typed: amount(typed), own: amount(own) });
    return line('math', text, ok ? 2 : 0, r.totals.move);
}
function forecastLine(r, skill, id, hard) {
    const words = W[id];
    if (!r.forecast)
        return notReached(skill, UI.forecast.rows[id].name, hard);
    const typed = r.forecast.values[id];
    const ok = typed !== undefined && Math.abs(typed - FORECAST_RIGHT[id]) <= TOLERANCE;
    const shown = typed === undefined ? W.empty : amount(typed);
    return line(skill, fill(ok ? words.ok : words.miss, { typed: shown }), ok ? 2 : 0, r.forecast.move, hard);
}
/** Everything the report saw, with its points: the reading and the card both rest on it. */
function linesOf(r) {
    if (!r.begun)
        return SKILL_IDS.map((skill) => notReached(skill, UI.title));
    return [
        ...docLines(r),
        totalLine(r, 'book'),
        totalLine(r, 'cash'),
        forecastLine(r, 'math', 'fuel', true),
        forecastLine(r, 'forecast', 'salary', true),
        forecastLine(r, 'forecast', 'rent', false),
        forecastLine(r, 'forecast', 'repair', true),
    ];
}
/** A level needs at least two moments that count; fewer is «не видно». */
const MIN_MOMENTS = 2;
/** Without one hard moment solved, the level stops at 3. */
const CAP_WITHOUT_HARD = 3;
function read(input, moves) {
    const last = replay(input, moves);
    const r = last.ok ? reportOf(last.state) : null;
    const lines = r ? linesOf(r) : [];
    return {
        skills: FINANCE_REPORT_META.skills.map(({ skill, side }) => {
            const counted = lines.filter((l) => l.skill === skill && l.points !== null && !l.info);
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
export const financeReportEngine = { start, play, replay, read };
/** shortcut: the lines are in Russian for every reader until the translations are in (A6), as in finance. */
export const financeReportTeller = (input, moves) => {
    const last = replay({ ...input, language: 'ru' }, moves);
    const r = last.ok && last.end ? reportOf(last.state) : null;
    if (!r)
        return null;
    const lines = linesOf(r);
    return {
        skills: SKILL_IDS.map((skill) => {
            const told = lines.filter((l) => l.skill === skill);
            return { skill, lines: told.map((l) => l.text), points: told.map((l) => l.points) };
        }),
    };
};
export const FINANCE_REPORT_MODULE = {
    meta: FINANCE_REPORT_META,
    engine: financeReportEngine,
    tell: financeReportTeller,
};
