// «Сошлось»'s drawing script (shared/src/services/assessment/README.md, «The drawing script»). The page that plays a
// module hands it each screen the engine made, already in the candidate's language; this script draws the bank and the
// books, the director's call and the shops' calls, and hands one move back through `ctx.move`. It asks nothing of the
// network, stores nothing and goes nowhere. It knows no answer: the key stays in the engine, on the server.
//
// The candidate picks rows, then an action under the list. Everything is a button or a field, so it works by tap, by
// mouse and by keyboard alone (A5). The look is in finance.css, all of it under .mc.
(() => {
  "use strict";

  const ESCAPED = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESCAPED[c]);
  const fill = (text, values) => Object.entries(values).reduce((s, [k, v]) => s.replace(`{${k}}`, v), text);
  // «5,4» and «5.4» are the same sum
  const numberOf = (text) => {
    const clean = String(text).replace(/\s/g, "").replace(",", ".");
    return clean === "" || Number.isNaN(Number(clean)) ? null : Number(clean);
  };
  const tenths = (v) => (Math.abs(v) / 10).toFixed(1).replace(".", ",");

  // What the candidate has picked on the screen now; a taken move clears it, a refused move keeps it.
  let shown = "";
  let picked = new Set();
  let fixing = false;
  let whose = null;

  const note = (ctx) => (ctx.note ? `<p class="mc-note" role="alert">${esc(ctx.note)}</p>` : "");
  const head = (d) => `<p class="mc-title">${esc(d.title)}</p>`;

  function wire(el, selector, handler) {
    el.querySelectorAll(selector).forEach((node) => node.addEventListener("click", () => handler(node)));
  }

  // ---------------------------------------------------------------- the books and the bank

  function rowButton(r, d) {
    const doc = d.opened.includes(r.id) ? `<span class="mc-tag">${esc(d.ui.doc.toLowerCase())}</span>` : "";
    const was = r.was ? `<span class="mc-was">${esc(r.was)}</span>` : "";
    return (
      `<button type="button" class="mc-row" data-id="${esc(r.id)}" aria-pressed="${picked.has(r.id)}">` +
      `<span class="mc-date">${esc(r.date)}</span>` +
      `<span class="mc-name">${esc(r.name)}${doc}</span>` +
      `<span class="mc-sum">${esc(r.sum)}${was}</span></button>`
    );
  }

  function side(title, rows, d) {
    const list = rows.length ? rows.map((r) => rowButton(r, d)).join("") : `<p class="mc-empty">—</p>`;
    return `<section class="mc-side"><h3>${esc(title)}</h3><div class="mc-rows">${list}</div></section>`;
  }

  // The actions the picked rows allow. A pair needs equal sums: the screen says so before the engine has to refuse.
  function actionsOf(d) {
    const all = [...d.bank, ...d.book];
    const rows = all.filter((r) => picked.has(r.id));
    const bank = rows.filter((r) => r.side === "bank");
    const book = rows.filter((r) => r.side === "book");
    const one = rows.length === 1 ? rows[0] : null;
    const acts = [];
    if (bank.length && book.length) {
      const a = bank.reduce((t, r) => t + r.value, 0);
      const b = book.reduce((t, r) => t + r.value, 0);
      acts.push({ act: "pair", off: a !== b ? fill(d.ui.unequal, { a: tenths(a), b: tenths(b) }) : "" });
    }
    if (one) {
      const used = d.opened.includes(one.id);
      acts.push({ act: "open", off: !used && d.docsLeft === 0 ? "0" : "" });
      if (one.side === "book") acts.push({ act: "fix" }, { act: "drop" }, { act: "transit" });
      else acts.push({ act: "add" }, { act: "unknown" });
    }
    // the practice teaches the pair alone
    return { acts: d.train ? acts.filter((a) => a.act === "pair") : acts, rows, one };
  }

  function actionBar(d) {
    const { acts, one } = actionsOf(d);
    if (!acts.length) return `<div class="mc-bar"><p class="mc-hint">${esc(d.ui.pick)}</p></div>`;
    const why = acts.find((a) => a.act === "pair" && a.off);
    const buttons = acts
      .map(
        (a) =>
          `<button type="button" class="mc-act${a.act === "pair" ? " is-main" : ""}" data-act="${a.act}"` +
          `${a.off ? " disabled" : ""}>${esc(d.ui.acts[a.act])}</button>`,
      )
      .join("");
    const fix =
      fixing && one && one.side === "book"
        ? `<div class="mc-fix"><label><span>${esc(d.ui.fixField)}</span>` +
          `<input type="text" inputmode="decimal" autocomplete="off" value="${esc(tenths(one.value))}"></label>` +
          `<button type="button" class="mc-act is-main" data-fix>${esc(d.ui.fixGo)}</button></div>`
        : "";
    return (
      `<div class="mc-bar">${why ? `<p class="mc-hint">${esc(why.off)}</p>` : ""}` +
      `<div class="mc-acts">${buttons}</div>${fix}</div>`
    );
  }

  function doneList(d) {
    if (!d.done.length) return "";
    const items = d.done
      .map(
        (x) =>
          `<li><span class="mc-done-rows">${x.rows.map((r) => `${esc(r.name)} ${esc(r.sum)}`).join(" · ")}</span>` +
          `<span class="mc-done-as">${esc(x.as)}</span>` +
          `<button type="button" class="mc-undo" data-id="${esc(x.rows[0].id)}">${esc(d.ui.undo)}</button></li>`,
      )
      .join("");
    return `<details class="mc-done"><summary>${esc(d.ui.done)}: ${d.done.length}</summary><ul>${items}</ul></details>`;
  }

  function drawRecon(el, d, ctx) {
    const zero = d.diff.side === null;
    const where = d.diff.side ? `<small>${esc(d.ui[d.diff.side])}</small>` : "";
    el.innerHTML =
      `<div class="mc">${head(d)}` +
      `<header class="mc-top"><div class="mc-diff${zero ? " is-zero" : ""}">` +
      `<span>${esc(d.ui.diff)}</span><b>${esc(d.diff.sum)}</b>${where}</div>` +
      `<p class="mc-meta">${esc(fill(d.ui.left, { n: d.left }))} · ${esc(fill(d.ui.docs, { n: d.docsLeft }))}</p></header>` +
      (d.news ? `<p class="mc-news" role="status">${esc(d.news)}</p>` : "") +
      (d.train ? `<p class="mc-news mc-train">${esc(d.train)}</p>` : "") +
      note(ctx) +
      side(d.ui.bank, d.bank, d) +
      side(d.ui.book, d.book, d) +
      (d.doc
        ? `<aside class="mc-doc"><p class="mc-doc-head">${esc(d.ui.doc)}: ${esc(d.doc.name)}</p><p>${esc(d.doc.text)}</p></aside>`
        : "") +
      actionBar(d) +
      doneList(d) +
      (d.train ? "" : `<button type="button" class="mc-close">${esc(d.ui.acts.close)}</button>`) +
      `</div>`;

    const redraw = () => {
      const open = el.querySelector(".mc-done")?.open;
      drawRecon(el, d, { ...ctx, note: "" });
      if (open) el.querySelector(".mc-done").open = true;
    };
    wire(el, ".mc-row", (b) => {
      const id = b.dataset.id;
      if (picked.has(id)) picked.delete(id);
      else picked.add(id);
      fixing = false;
      redraw();
    });
    const send = (act, values) => {
      if (ctx.busy()) return;
      ctx.move(act, { values });
    };
    wire(el, ".mc-act[data-act]", (b) => {
      const act = b.dataset.act;
      const { rows } = actionsOf(d);
      if (act === "fix") {
        fixing = !fixing;
        redraw();
        el.querySelector(".mc-fix input")?.focus();
        return;
      }
      send(act, Object.fromEntries(rows.map((r) => [r.id, 1])));
    });
    const fixInput = el.querySelector(".mc-fix input");
    const sendFix = () => {
      const { one } = actionsOf(d);
      const n = numberOf(fixInput.value);
      if (one && n !== null && n > 0) send("fix", { [one.id]: n });
    };
    wire(el, "[data-fix]", sendFix);
    fixInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") sendFix();
    });
    wire(el, ".mc-undo", (b) => send("undo", { [b.dataset.id]: 1 }));
    wire(el, ".mc-close", () => {
      if (!ctx.busy()) ctx.move("close");
    });
  }

  // ---------------------------------------------------------------- the director and the shops

  function sumField(label) {
    return (
      `<label class="mc-field"><span>${esc(label)}</span>` +
      `<input type="text" inputmode="decimal" autocomplete="off"></label>`
    );
  }

  function drawBoss(el, d, ctx) {
    el.innerHTML =
      `<div class="mc">${head(d)}` +
      (d.said ? `<p class="mc-said">${esc(d.said)}</p>` : "") +
      (d.doc ? `<aside class="mc-doc"><p>${esc(d.doc)}</p></aside>` : "") +
      `<section class="mc-call"><p class="mc-who">${esc(d.who)}</p><p class="mc-ask">${esc(d.ask)}</p>` +
      note(ctx) +
      sumField(d.ui.field) +
      `<button type="button" class="mc-act is-main mc-send" disabled>${esc(d.ui.send)}</button></section></div>`;
    const input = el.querySelector(".mc-field input");
    const go = el.querySelector(".mc-send");
    const value = () => numberOf(input.value);
    input.addEventListener("input", () => {
      go.disabled = value() === null;
    });
    const send = () => {
      if (value() !== null && !ctx.busy()) ctx.move("answer", { values: { sum: value() } });
    };
    go.addEventListener("click", send);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") send();
    });
    input.focus();
  }

  function drawCase(el, d, ctx) {
    if (d.shops.length === 1) whose = d.shops[0].id;
    const people = d.people
      .map(
        (p) =>
          `<button type="button" class="mc-person" data-id="${esc(p.id)}"${p.asked || d.left === 0 ? " disabled" : ""}>` +
          `${esc(p.name)}</button>`,
      )
      .join("");
    const replies = d.replies.map((r) => `<li><b>${esc(r.name)}:</b> ${esc(r.says)}</li>`).join("");
    const shops =
      d.shops.length > 1
        ? `<fieldset class="mc-whose"><legend>${esc(d.ui.whose)}</legend>` +
          d.shops
            .map(
              (s) =>
                `<button type="button" class="mc-chip" data-id="${esc(s.id)}" aria-pressed="${whose === s.id}">${esc(s.name)}</button>`,
            )
            .join("") +
          `</fieldset>`
        : "";
    el.innerHTML =
      `<div class="mc">${head(d)}` +
      (d.head ? d.head.map((p) => `<p class="mc-lead">${esc(p)}</p>`).join("") : "") +
      `<section class="mc-call"><p class="mc-who">${esc(d.step)}</p>` +
      d.text.map((t) => `<p class="mc-ask">${esc(t)}</p>`).join("") +
      (replies ? `<ul class="mc-replies">${replies}</ul>` : "") +
      `<p class="mc-meta">${esc(d.ui.ask)} · ${esc(d.ui.left)}</p><div class="mc-people">${people}</div></section>` +
      `<section class="mc-answer"><p class="mc-q">${esc(d.ui.question)}</p>` +
      note(ctx) +
      shops +
      sumField(d.ui.sum) +
      `<button type="button" class="mc-act is-main mc-send" disabled>${esc(d.ui.send)}</button>` +
      `<button type="button" class="mc-act mc-fine">${esc(d.ui.fine)}</button></section></div>`;

    const input = el.querySelector(".mc-field input");
    const go = el.querySelector(".mc-send");
    const value = () => numberOf(input.value);
    const ready = () => {
      go.disabled = value() === null || !whose;
    };
    input.addEventListener("input", ready);
    ready();
    wire(el, ".mc-person", (b) => {
      if (!ctx.busy()) ctx.move(`ask-${b.dataset.id}`);
    });
    wire(el, ".mc-chip", (b) => {
      whose = b.dataset.id;
      el.querySelectorAll(".mc-chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      ready();
    });
    go.addEventListener("click", () => {
      if (!go.disabled && !ctx.busy()) ctx.move(`answer-${whose}`, { values: { sum: value() } });
    });
    wire(el, ".mc-fine", () => {
      if (!ctx.busy()) ctx.move("fine");
    });
  }

  function drawIntro(el, d, ctx) {
    el.innerHTML =
      `<div class="mc mc-intro"><h2>${esc(d.title)}</h2><p class="mc-lead">${esc(d.lead)}</p>` +
      d.body.map((p) => `<p>${esc(p)}</p>`).join("") +
      note(ctx) +
      `<button type="button" class="mc-act is-main mc-start">${esc(d.start)}</button></div>`;
    wire(el, ".mc-start", () => {
      if (!ctx.busy()) ctx.move("start");
    });
  }

  function draw(el, d, ctx) {
    // a new case starts with nobody named yet
    const key = d.kind === "case" ? d.step : "";
    if (key !== shown) {
      shown = key;
      whose = null;
    }
    if (d.kind === "intro") return drawIntro(el, d, ctx);
    if (d.kind === "recon") return drawRecon(el, d, ctx);
    if (d.kind === "boss") return drawBoss(el, d, ctx);
    if (d.kind === "case") return drawCase(el, d, ctx);
    el.innerHTML = `<div class="mc mc-intro"><h2>${esc(d.title)}</h2><p class="mc-lead">${esc(d.text)}</p></div>`;
  }

  function reset() {
    shown = "";
    picked = new Set();
    fixing = false;
    whose = null;
  }

  window.AveryModules = window.AveryModules || {};
  // a move was taken: the next screen starts with nothing picked (a refused move keeps the picks); after a document
  // the row stays picked, as one usually acts on it next
  function moved(choice) {
    fixing = false;
    if (choice === "open") return;
    picked = new Set();
  }

  window.AveryModules["finance"] = { draw, moved, reset };
})();
