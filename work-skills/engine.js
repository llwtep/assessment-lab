/**
 * «Рабочие навыки»: a general test for line workers (warehouse, shop floor, delivery), in three parts. The candidate
 * follows written rules on ten small cases, compares eight delivery notes with their labels, and says in eight
 * situations which actions are allowed. All the rules needed for the first two parts are on the screen: it asks for no
 * warehouse knowledge (its passport: docs/assessment/tests/work-skills.md).
 *
 * The seed orders the cases inside a rule set, the scenes and the actions. The tables keep their order, short ones
 * first. The key is here, on the server: worked out from the rules for a case, from the values for a table, written
 * down for a scene. How long each answer took is told to the hiring manager and never moves a level (A5).
 */
import { GAME_TIME_UP, } from './contract.js';
import { moduleLimitMs, } from './contract.js';
import { seeded, shuffled } from './seeded.js';
import { ACTION_WORDS, CASE_ACTIONS, DEED_IDS, FACT, FIELDS, GOODS, NEW_RULES, PARTS, PRACTICE_WORDS, PART_IDS, RECRUITER, RULES, SCENES, SCENE_IDS, UI, textSetOf, } from './texts.js';
export const WORK_SKILLS_META = {
    id: 'work-skills',
    // 2: a practice case first, the frozen goods rule with examples, one frozen case fewer
    version: 2,
    title: RECRUITER.title,
    minutes: 15,
    languages: ['ru', 'uz', 'en'],
    skills: PART_IDS.map((skill) => ({
        skill,
        side: skill === 'safety' ? 'soft' : 'hard',
        ...RECRUITER.skills[skill],
    })),
    // the method's level: no practitioner has read the safety key and there are no norms yet
    evidence: 1,
};
const delivery = (good, due, got, temp, torn = 0) => ({
    set: 'receive',
    good,
    frozen: temp < 0,
    due,
    got,
    temp,
    torn,
});
const order = (number, at, urgent, paid, boxes) => ({
    set: 'send',
    number,
    at,
    urgent,
    paid,
    boxes,
});
/** One answer comes twice in each set, so the last case cannot be guessed from the answers already used. */
export const CASES = {
    'case-1': delivery('cookies', 60, 57, 14),
    'case-2': delivery('fish', 32, 32, -18),
    'case-3': delivery('berries', 45, 45, -14),
    'case-4': delivery('oil', 80, 79, 18, 3),
    'case-5': delivery('sugar', 50, 48, 19),
    'case-6': order('318', '15:20', true, true, 12),
    'case-7': order('324', '09:15', true, false, 4),
    'case-8': order('331', '13:40', false, true, 20),
    'case-9': order('347', '16:05', true, true, 24),
    'case-10': order('352', '11:50', false, true, 18),
};
/** Tried before the first set and never scored: the page after it explains the answer. */
export const PRACTICE = delivery('icecream', 24, 24, -12);
/** What the rules on the screen say to do. */
export function rightAction(c) {
    if (c.set === 'send') {
        if (!c.paid)
            return 'hold';
        if (c.boxes > 20)
            return 'ask';
        return c.urgent || c.at < '12:00' ? 'today' : 'tomorrow';
    }
    const refused = [c.torn > 0, c.frozen && c.temp > -18].filter(Boolean).length;
    const short = c.got < c.due ? 1 : 0;
    if (refused + short > 1)
        return 'senior';
    return refused ? 'refuse' : short ? 'note' : 'take';
}
const row = (field, paper, label = paper) => [field, paper, label];
/** From four lines to ten; two tables match in full. The later ones differ by one digit or two swapped ones. */
export const TABLES = {
    'table-1': [row('order', '20418'), row('code', 'AL-7352', 'AL-7532'), row('qty', '48'), row('date', '21.08.2027')],
    'table-2': [
        row('code', 'GR-60916'),
        row('lot', '4471-C'),
        row('qty', '144'),
        row('date', '03.11.2027'),
        row('kg', '9,60'),
    ],
    'table-3': [
        row('good', 'OLMA 0,95 L'),
        row('code', '83620517'),
        row('lot', '0925-26', '0952-26'),
        row('qty', '96'),
        row('date', '17.10.2027'),
    ],
    'table-4': [
        row('code', 'KT-330871', 'KT-330817'),
        row('order', '71846'),
        row('lot', '1188-A'),
        row('qty', '112'),
        row('date', '28.02.2027'),
        row('kg', '14,75', '14,57'),
    ],
    'table-5': [
        row('order', '558213'),
        row('good', 'CHOY 250 G'),
        row('bar', '4780039164825', '4780039146825'),
        row('lot', '6603-E'),
        row('qty', '240'),
        row('made', '12.06.2026'),
        row('date', '12.12.2027'),
    ],
    'table-6': [
        row('good', 'SHAKAR 5 KG'),
        row('code', 'PB-9096609', 'PB-9096009'),
        row('order', '90417'),
        row('bar', '4780061161106'),
        row('lot', '7117-B'),
        row('qty', '128'),
        row('date', '08.03.2027', '03.08.2027'),
        row('kg', '22,05'),
    ],
    'table-7': [
        row('bar', '4780088080808'),
        row('code', 'NN-6161166'),
        row('lot', '0606-26'),
        row('qty', '181'),
        row('made', '11.01.2026'),
        row('date', '11.01.2028'),
        row('kg', '10,01'),
        row('order', '1101011'),
        row('seal', '5355335'),
    ],
    'table-8': [
        row('order', '6409464', '6404964'),
        row('good', 'TUZ 1 KG'),
        row('code', 'ST-4484844'),
        row('bar', '4780055131573', '4780055131373'),
        row('lot', '3838-D'),
        row('qty', '383'),
        row('made', '30.09.2025'),
        row('date', '30.09.2027'),
        row('kg', '16,20'),
        row('seal', '7717177', '7717777'),
    ],
};
/** The actions that hurt nobody. How many there are changes from scene to scene, so neither «all» nor «none» works. */
export const ALLOWED = {
    lift: ['a', 'c'],
    forklift: ['b', 'd'],
    shock: ['c'],
    rack: ['b', 'c'],
    spill: ['a', 'c', 'd'],
    height: ['d'],
    fire: ['a', 'b', 'd'],
    drill: ['b', 'd'],
};
const isScene = (id) => SCENE_IDS.some((s) => s === id);
/** The scored task a screen shows; null for the others (the start, the practice, the page before each part). */
function itemOf(id) {
    const facts = CASES[id];
    if (facts)
        return { part: 'instructions', facts };
    const rows = TABLES[id];
    if (rows)
        return { part: 'checking', rows };
    return isScene(id) ? { part: 'safety', scene: id } : null;
}
const casesOf = (set) => Object.keys(CASES).filter((id) => CASES[id]?.set === set);
/** The screens in the order this seed gives. */
export function screensOf(seed) {
    const mixed = (ids, salt) => shuffled(ids, seeded(seed, salt));
    return [
        'start',
        'receive',
        'practice',
        'explained',
        ...mixed(casesOf('receive'), 'receive'),
        'send',
        ...mixed(casesOf('send'), 'send'),
        'checking',
        ...Object.keys(TABLES),
        'safety',
        ...mixed(SCENE_IDS, 'safety'),
    ];
}
const isRecord = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const isAnswer = (v) => isRecord(v) &&
    Array.isArray(v.picked) &&
    v.picked.every((p) => typeof p === 'string') &&
    typeof v.move === 'number' &&
    typeof v.ms === 'number';
/** The state as stored, checked: the core may hand back something old or broken. */
function dataOf(state) {
    const d = state.data;
    if (!isRecord(d) || !isRecord(d.answers))
        return null;
    if (!Number.isInteger(d.at) || Number(d.at) < 0)
        return null;
    if (typeof d.lastMs !== 'number' || typeof d.timedOut !== 'boolean')
        return null;
    const answers = {};
    for (const [id, answer] of Object.entries(d.answers)) {
        if (!isAnswer(answer))
            return null;
        answers[id] = answer;
    }
    return { at: Number(d.at), lastMs: d.lastMs, answers, timedOut: d.timedOut };
}
const fill = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replaceAll(`{${k}}`, String(v)), text);
/** The facts of a case as the card shows them. */
function factsOf(c, say) {
    if (c.set === 'send') {
        return [
            [say(FACT.number), c.number],
            [say(FACT.came), c.at],
            [say(FACT.kind), say(c.urgent ? FACT.urgent : FACT.usual)],
            [say(FACT.payment), say(c.paid ? FACT.paid : FACT.unpaid)],
            [say(FACT.count), String(c.boxes)],
        ];
    }
    return [
        [say(FACT.good), say(GOODS[c.good])],
        [say(FACT.due), fill(say(FACT.boxes), { n: c.due })],
        [say(FACT.got), fill(say(FACT.boxes), { n: c.got })],
        [say(FACT.temp), `${c.temp < 0 ? '−' : '+'}${Math.abs(c.temp)}°`],
        [say(FACT.torn), c.torn ? fill(say(FACT.tornSome), { n: c.torn }) : say(FACT.whole)],
    ];
}
const END_SCREEN = 'end';
const END = { story: [], writingPrompt: '', pitchPrompt: '' };
/** What the page draws next, in the candidate's language and script. Never a value from the key (A3). */
function screenOf(input, data) {
    // a language it is not written in is never offered (the meta); Russian keeps the engine from throwing
    const set = textSetOf(input.language, input.script) ?? 'ru';
    const say = (words) => words[set];
    const screens = screensOf(input.seed);
    const id = screens[data.at];
    const ui = { begin: say(UI.begin), next: say(UI.next), refuse: say(UI.refuse) };
    const title = say(UI.title);
    if (id === undefined) {
        return { id: END_SCREEN, data: { kind: 'end', title, text: say(data.timedOut ? UI.timeUp : UI.end), ui } };
    }
    if (id === 'start')
        return { id, data: { kind: 'start', title, text: [say(UI.about), say(UI.time)], ui } };
    const item = itemOf(id);
    const part = item?.part ?? (id === 'checking' || id === 'safety' ? id : 'instructions');
    const own = screens.filter((s) => itemOf(s)?.part === part);
    const head = {
        name: say(PARTS[part].name),
        part: fill(say(UI.part), { n: PART_IDS.indexOf(part) + 1, total: PART_IDS.length }),
        task: item
            ? fill(say(UI.task), { n: own.indexOf(id) + 1, total: own.length })
            : id === 'practice'
                ? say(PRACTICE_WORDS.task)
                : null,
        // the bar on top: how many tasks each part has, and how many are behind
        bar: PART_IDS.map((p) => screens.filter((s) => itemOf(s)?.part === p).length),
        done: screens.slice(0, data.at).filter((s) => itemOf(s)).length,
    };
    const rulesOf = (rules) => ({
        title: say(RULES[rules].title),
        items: RULES[rules].rules.map(say),
    });
    const caseScreen = (facts) => ({
        id,
        data: {
            kind: 'case',
            head,
            prompt: say(UI.what),
            rules: rulesOf(facts.set),
            card: { title: say(RULES[facts.set].card), facts: factsOf(facts, say) },
            options: CASE_ACTIONS[facts.set].map((a) => ({ id: a, text: say(ACTION_WORDS[a]) })),
            ui,
        },
    });
    if (id === 'practice')
        return caseScreen(PRACTICE);
    if (!item) {
        const sample = PARTS[part].sample;
        const words = id === 'send' ? NEW_RULES : id === 'explained' ? PRACTICE_WORDS : PARTS[part];
        return {
            id,
            data: {
                kind: 'intro',
                head,
                name: say(words.name),
                how: say(words.how),
                rules: part === 'instructions' ? rulesOf(id === 'send' ? 'send' : 'receive') : null,
                sample: sample ? { title: say(UI.example), text: say(sample.text), answer: say(sample.answer) } : null,
                ui,
            },
        };
    }
    if (item.part === 'instructions')
        return caseScreen(item.facts);
    if (item.part === 'checking') {
        return {
            id,
            data: {
                kind: 'table',
                head,
                prompt: say(UI.differ),
                columns: [say(UI.paper), say(UI.label)],
                rows: item.rows.map(([field, paper, label]) => ({ id: field, name: say(FIELDS[field]), paper, label })),
                same: say(UI.same),
                ui,
            },
        };
    }
    const scene = SCENES[item.scene];
    return {
        id,
        data: {
            kind: 'scene',
            head,
            text: say(scene.text),
            prompt: say(UI.judge),
            yes: say(UI.yes),
            no: say(UI.no),
            options: shuffled(DEED_IDS, seeded(input.seed, id)).map((d) => ({ id: d, text: say(scene.deeds[d]) })),
            ui,
        },
    };
}
// ---------------------------------------------------------------- the moves
/** The move that leaves a screen with no answer, and the one that says a table matches in full. */
export const GO = 'go';
export const SAME = 'same';
/** What a move picked on a task, or why it is refused. */
function pickedOf(item, move) {
    if (item.part === 'instructions') {
        if (move.choice === undefined)
            return 'malformed';
        return CASE_ACTIONS[item.facts.set].some((a) => a === move.choice) ? [move.choice] : 'not_allowed';
    }
    const values = Object.entries(move.values ?? {});
    if (item.part === 'checking') {
        if (move.choice !== undefined)
            return move.choice === SAME && !values.length ? [] : 'not_allowed';
        if (!values.length || values.some(([, v]) => v !== 1))
            return 'malformed';
        if (values.some(([id]) => !item.rows.some(([field]) => field === id)))
            return 'not_allowed';
        return item.rows.map(([field]) => field).filter((field) => move.values?.[field] === 1);
    }
    // every action is marked: 1 allowed, 0 not
    if (values.length !== DEED_IDS.length || values.some(([, v]) => v !== 0 && v !== 1))
        return 'malformed';
    if (DEED_IDS.some((id) => move.values?.[id] === undefined))
        return 'not_allowed';
    return DEED_IDS.filter((id) => move.values?.[id] === 1);
}
const refuse = (refusal) => ({ ok: false, refusal });
function stepOf(input, data) {
    const state = { gameId: WORK_SKILLS_META.id, version: WORK_SKILLS_META.version, data };
    return { state, screen: screenOf(input, data), end: data.at >= screensOf(input.seed).length ? END : null };
}
function start(input) {
    return stepOf(input, { at: 0, lastMs: 0, answers: {}, timedOut: false });
}
function play(input, state, move) {
    const { id, version } = WORK_SKILLS_META;
    if (input.version !== version || state.version !== version || state.gameId !== id)
        return refuse('version');
    const data = dataOf(state);
    if (!data)
        return refuse('malformed');
    const screens = screensOf(input.seed);
    const screen = screens[data.at];
    if (screen === undefined)
        return refuse('finished');
    if (move.screenId !== screen)
        return refuse('wrong_screen');
    if (move.atMs >= moduleLimitMs(WORK_SKILLS_META)) {
        if (move.choice !== GAME_TIME_UP)
            return refuse('out_of_time');
        return { ok: true, ...stepOf(input, { ...data, at: screens.length, timedOut: true }) };
    }
    const next = { ...data, at: data.at + 1, lastMs: move.atMs };
    const item = itemOf(screen);
    if (screen === 'practice') {
        const tried = pickedOf({ part: 'instructions', facts: PRACTICE }, move);
        return typeof tried === 'string' ? refuse(tried) : { ok: true, ...stepOf(input, next) };
    }
    if (!item)
        return move.choice === GO ? { ok: true, ...stepOf(input, next) } : refuse('not_allowed');
    const picked = pickedOf(item, move);
    if (typeof picked === 'string')
        return refuse(picked);
    // every screen takes one move, so a move's place in the list is its screen's
    const answer = { picked, move: data.at, ms: Math.max(0, move.atMs - data.lastMs) };
    return { ok: true, ...stepOf(input, { ...next, answers: { ...data.answers, [screen]: answer } }) };
}
/** Plays the stored moves from the start, stopping at the first one refused. */
function playAll(input, moves) {
    let reached = start(input);
    let last = { ok: true, ...reached };
    for (const move of moves) {
        last = play(input, reached.state, move);
        if (!last.ok)
            break;
        reached = last;
    }
    return { last, reached };
}
const replay = (input, moves) => playAll(input, moves).last;
// ---------------------------------------------------------------- the reading
const wrongRows = (rows) => rows.filter(([, a, b]) => a !== b).map(([field]) => field);
/**
 * A case is right or wrong. A table is 2 with every difference found and none made up, 1 with only some found. A scene
 * is 2 with every action right, 1 with one safe action forbidden, 0 with a dangerous one allowed.
 */
function judge(item, { picked }) {
    if (item.part === 'instructions') {
        return { points: picked[0] === rightAction(item.facts) ? 2 : 0, passed: [], held: [] };
    }
    if (item.part === 'checking') {
        const wrong = wrongRows(item.rows);
        const passed = wrong.filter((field) => !picked.includes(field));
        const held = picked.filter((field) => !wrong.some((f) => f === field));
        const points = held.length || (wrong.length && passed.length === wrong.length) ? 0 : passed.length ? 1 : 2;
        return { points, passed, held };
    }
    const allowed = ALLOWED[item.scene];
    const passed = picked.filter((id) => !allowed.some((a) => a === id));
    const held = allowed.filter((id) => !picked.includes(id));
    return { points: passed.length || held.length > 1 ? 0 : held.length ? 1 : 2, passed, held };
}
/**
 * The share of points each level from 2 up needs. Stricter than the room's usual quarter steps: the rules are on the
 * screen, so half of the answers right is not yet working by them.
 * shortcut: the cut-offs are the author's guess, set them from the pilot's results (the passport, § 8).
 */
const LEVEL_FROM = [0.5, 0.7, 0.85, 1];
function readPart(part, input, answers) {
    const side = part === 'safety' ? 'soft' : 'hard';
    const tasks = screensOf(input.seed).filter((id) => itemOf(id)?.part === part);
    const seen = tasks.flatMap((id) => {
        const [item, answer] = [itemOf(id), answers[id]];
        return item && answer ? [{ points: judge(item, answer).points, move: answer.move }] : [];
    });
    const moves = seen.map((s) => s.move);
    // half of a part shows too little
    if (seen.length * 2 < tasks.length)
        return { skill: part, side, level: null, moves, why: 'not_reached' };
    const share = seen.reduce((sum, s) => sum + s.points, 0) / (2 * seen.length);
    const level = 1 + LEVEL_FROM.filter((from) => share >= from).length;
    return {
        skill: part,
        side,
        level,
        moves,
        why: level >= 4 ? 'mostly_right' : level === 3 ? 'some_wrong' : 'often_wrong',
    };
}
function read(input, moves) {
    const answers = dataOf(playAll(input, moves).reached.state)?.answers ?? {};
    return { skills: PART_IDS.map((part) => readPart(part, input, answers)) };
}
export const workSkillsEngine = { start, play, replay, read };
// ---------------------------------------------------------------- the hiring manager's lines
/**
 * The shortest time a task can be read in.
 * shortcut: guessed at some 40 letters a second and 0.6 s a table line, check it on workers' answers in the pilot.
 */
const readingMs = (item) => item.part === 'instructions' ? 2_500 : item.part === 'checking' ? 600 * item.rows.length : 5_000;
/** What the hiring manager reads: each task in the order played, what went wrong in it, and how long it took. */
export const workSkillsTeller = (input, moves) => {
    const set = textSetOf(input.language, input.script);
    if (input.language === 'nl' || !set)
        return null;
    const { last, reached } = playAll(input, moves);
    const data = dataOf(reached.state);
    if (!last.ok || !reached.end || !data)
        return null;
    const reader = input.language;
    const words = RECRUITER.lines;
    const say = (text, values = {}) => fill(text[reader], values);
    const screens = screensOf(input.seed);
    const lineOf = (id, item) => {
        const answer = data.answers[id];
        let name;
        if (item.part === 'instructions') {
            name = item.facts.set === 'send' ? `№ ${item.facts.number}` : GOODS[item.facts.good][set];
        }
        else if (item.part === 'checking') {
            name = say(words.table, { n: Object.keys(TABLES).indexOf(id) + 1, rows: item.rows.length });
        }
        else
            name = say(SCENES[item.scene].name);
        if (!answer)
            return { line: `${name}: ${say(words.none)}`, points: null };
        const { points, passed, held } = judge(item, answer);
        const found = [];
        if (points === 2)
            found.push(say(words.right));
        else if (item.part === 'instructions') {
            const got = CASE_ACTIONS[item.facts.set].find((a) => a === answer.picked[0]) ?? 'take';
            found.push(say(words.byRules, { got: ACTION_WORDS[got][set], right: ACTION_WORDS[rightAction(item.facts)][set] }));
        }
        else if (item.part === 'checking') {
            const list = (ids) => item.rows
                .filter(([f]) => ids.includes(f))
                .map(([f]) => FIELDS[f][set].toLowerCase())
                .join(', ');
            if (passed.length)
                found.push(say(words.missed, { list: list(passed) }));
            if (held.length)
                found.push(say(words.extra, { list: list(held) }));
        }
        else {
            const { deeds } = SCENES[item.scene];
            const list = DEED_IDS.filter((d) => passed.includes(d))
                .map((d) => `«${deeds[d][set]}»`)
                .join(', ');
            if (passed.length)
                found.push(say(words.risky, { list }));
            if (held.length)
                found.push(say(words.overcautious, { n: held.length }));
        }
        const pace = say(answer.ms < readingMs(item) ? words.fast : words.seconds, { n: Math.round(answer.ms / 1000) });
        return { line: `${name}: ${found.join('; ')}. ${pace}`, points };
    };
    return {
        skills: PART_IDS.map((part) => {
            const told = screens.flatMap((id) => {
                const item = itemOf(id);
                return item?.part === part ? [lineOf(id, item)] : [];
            });
            return { skill: part, lines: told.map((t) => t.line), points: told.map((t) => t.points) };
        }),
    };
};
export const WORK_SKILLS_MODULE = {
    meta: WORK_SKILLS_META,
    engine: workSkillsEngine,
    tell: workSkillsTeller,
};
