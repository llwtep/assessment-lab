/**
 * The seeded order the room's modules show their options in. Pure: only the seed and the salt decide, so the same game
 * shows the same order every time and replays to the same end (the game contract: no randomness but the seed).
 */
/** A small seeded generator (xorshift on 32 bits), salted per screen, so each screen gets its own order. */
export function seeded(seed, salt) {
    let h = (Math.trunc(seed) ^ 0x6d2b79f5) >>> 0;
    for (const c of salt)
        h = Math.imul(h ^ c.charCodeAt(0), 0x5bd1e995) >>> 0;
    if (h === 0)
        h = 1;
    return () => {
        h ^= h << 13;
        h ^= h >>> 17;
        h ^= h << 5;
        h >>>= 0;
        return h / 0x1_0000_0000;
    };
}
/** A copy of `items` in the order `next` gives (Fisher–Yates). */
export function shuffled(items, next) {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        const kept = out[i];
        out[i] = out[j];
        out[j] = kept;
    }
    return out;
}
