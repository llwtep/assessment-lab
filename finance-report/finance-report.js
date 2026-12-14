// «Отчёт за ноябрь»'s drawing script (shared/src/services/assessment/README.md, «The drawing script»). The page that
// plays a module hands it each screen the engine made; this script draws the documents, the director's note and the
// forecast, and hands one move back through `ctx.move`. It asks nothing of the network, stores nothing and goes
// nowhere. It knows no answer: the key stays in the engine, on the server.
//
// One document opens at a time under its line in the list: an article, two yes/no questions, «Готово». Everything is a
// button or a field, so it works by tap, by mouse and by keyboard alone (A5). The look is in finance-report.css, under .fr.
(() => {
  "use strict";

  const ESCAPED = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESCAPED[c]);
  // «5,4» and «5.4» are the same sum
  const numberOf = (text) => {
    const clean = String(text).replace(/\s/g, "").replace(",", ".");
    return clean === "" || Number.isNaN(Number(clean)) ? null : Number(clean);
  };

  // The document open now and the answers picked in it but not yet sent; a taken move closes it.
  let openId = null;
  let draft = null;
  // What was typed in the forecast and the totals, kept across a redraw after a refused move.
  let typed = {};

  const note = (ctx) => (ctx.note ? `<p class="fr-note" role="alert">${esc(ctx.note)}</p>` : "");
  const head = (d) => `<p class="fr-title">${esc(d.title)}</p>`;
  function wire(el, selector, handler) {
    el.querySelectorAll(selector).forEach((node) => node.addEventListener("click", () => handler(node)));
  }

  // ---------------------------------------------------------------- the documents

  const answerOf = (d, s) => {
    if (!s) return "";
    const name = d.articles.find((a) => a.id === s.article)?.name ?? "";
    if (s.article === "dup") return name;
    const yn = (b) => (b ? d.ui.yes : d.ui.no).toLowerCase();
    return `${name} · ${yn(s.book)} · ${yn(s.cash)}`;
  };

  function choice(name, value, current, label, locked) {
    return (
      `<button type="button" class="fr-chip" data-${name}="${esc(value)}" aria-pressed="${current === value}"` +
      `${locked ? " disabled" : ""}>${esc(label)}</button>`
    );
  }

  function panel(d, doc) {
    const locked = doc.locked;
    const a = draft.article;
    const articles = d.articles.map((x) => choice("article", x.id, a, x.name, locked)).join("");
    const yesNo = (name, label) =>
      `<fieldset class="fr-q"><legend>${esc(label)}</legend>` +
      choice(name, "1", draft[name], d.ui.yes, locked) +
      choice(name, "0", draft[name], d.ui.no, locked) +
      `</fieldset>`;
    const ready = a && (a === "dup" || (draft.book !== null && draft.cash !== null));
    return (
      `<div class="fr-panel" id="fr-panel">` +
      `<p class="fr-who">${esc(doc.who)} · ${esc(doc.date)}</p><p class="fr-text">${esc(doc.text)}</p>` +
      `<fieldset class="fr-q"><legend>${esc(d.ui.article)}</legend><div class="fr-chips">${articles}</div></fieldset>` +
      (a === "dup" ? "" : yesNo("book", d.ui.book) + yesNo("cash", d.ui.cash)) +
      (locked
        ? `<p class="fr-locked">${esc(d.ui.locked)}</p>`
        : `<button type="button" class="fr-act is-main" data-done${ready ? "" : " disabled"}>${esc(d.ui.done)}</button>`) +
      `</div>`
    );
  }

  function docLine(d, doc) {
    const open = doc.id === openId;
    const status = doc.sorted
      ? `<span class="fr-status">${esc(answerOf(d, doc.sorted))}</span>`
      : `<span class="fr-status is-todo">${esc(d.ui.pick)}</span>`;
    return (
      `<li class="fr-doc${doc.sorted ? " is-done" : ""}${open ? " is-open" : ""}">` +
      `<button type="button" class="fr-line" data-doc="${esc(doc.id)}" aria-expanded="${open}">` +
      `<span class="fr-n">${esc(doc.n)}</span><span class="fr-name">${esc(doc.name)}${status}</span>` +
      `<span class="fr-sum">${esc(doc.sum)}</span></button>` +
      (open ? panel(d, doc) : "") +
      `</li>`
    );
  }

  function totals(d) {
    if (!d.ready) return "";
    const field = (name, label) =>
      `<label class="fr-field"><span>${esc(label)}</span>` +
      `<input type="text" inputmode="decimal" autocomplete="off" data-total="${name}" value="${esc(typed[name] ?? "")}"></label>`;
    return (
      `<section class="fr-totals"><p>${esc(d.ui.totals)}</p>` +
      field("book", d.ui.bookTotal) +
      field("cash", d.ui.cashTotal) +
      `<button type="button" class="fr-act is-main" data-submit disabled>${esc(d.ui.submit)}</button></section>`
    );
  }

  function drawDocs(el, d, ctx) {
    const doc = d.docs.find((x) => x.id === openId);
    if (!doc) openId = null;
    el.innerHTML =
      `<div class="fr">${head(d)}` +
      `<header class="fr-top"><h2>${esc(d.ui.head)}</h2><p class="fr-meta">${esc(d.left)}</p></header>` +
      (d.train ? `<p class="fr-hint">${esc(d.train)}</p>` : "") +
      note(ctx) +
      `<ol class="fr-docs">${d.docs.map((x) => docLine(d, x)).join("")}</ol>` +
      totals(d) +
      `</div>`;
    const redraw = () => drawDocs(el, d, { ...ctx, note: "" });

    wire(el, "[data-doc]", (b) => {
      const id = b.dataset.doc;
      if (openId === id) {
        openId = null;
      } else {
        openId = id;
        const s = d.docs.find((x) => x.id === id)?.sorted;
        draft = s
          ? { article: s.article, book: s.book ? "1" : "0", cash: s.cash ? "1" : "0" }
          : { article: null, book: null, cash: null };
      }
      redraw();
      el.querySelector("#fr-panel")?.scrollIntoView({ block: "nearest" });
    });
    for (const name of ["article", "book", "cash"]) {
      wire(el, `[data-${name}]`, (b) => {
        draft[name] = b.dataset[name];
        redraw();
      });
    }
    wire(el, "[data-done]", () => {
      if (ctx.busy() || !openId) return;
      const index = d.articles.findIndex((x) => x.id === draft.article);
      const dup = draft.article === "dup";
      ctx.move(`set-${openId}`, {
        values: { article: index, book: dup ? 0 : Number(draft.book), cash: dup ? 0 : Number(draft.cash) },
      });
    });

    const inputs = [...el.querySelectorAll("[data-total]")];
    const submit = el.querySelector("[data-submit]");
    const check = () => {
      inputs.forEach((i) => (typed[i.dataset.total] = i.value));
      if (submit) submit.disabled = inputs.some((i) => numberOf(i.value) === null || numberOf(i.value) < 0);
    };
    inputs.forEach((i) => i.addEventListener("input", check));
    check();
    submit?.addEventListener("click", () => {
      if (submit.disabled || ctx.busy()) return;
      ctx.move("submit", { values: Object.fromEntries(inputs.map((i) => [i.dataset.total, numberOf(i.value)])) });
    });
  }

  // ---------------------------------------------------------------- the director and the forecast

  function drawBoss(el, d, ctx) {
    el.innerHTML =
      `<div class="fr">${head(d)}<section class="fr-call"><p class="fr-who">${esc(d.ui.who)}</p>` +
      `<p class="fr-ask">${esc(d.ui.text)}</p>${note(ctx)}` +
      `<button type="button" class="fr-act" data-boss="boss-move">${esc(d.ui.move)}</button>` +
      `<button type="button" class="fr-act" data-boss="boss-keep">${esc(d.ui.keep)}</button></section></div>`;
    wire(el, "[data-boss]", (b) => {
      if (!ctx.busy()) ctx.move(b.dataset.boss);
    });
  }

  function drawForecast(el, d, ctx) {
    const [sep, oct, nov, dec] = d.ui.months;
    const rows = d.rows
      .map(
        (r) =>
          `<li class="fr-fc"><p class="fr-fc-name">${esc(r.name)}</p>` +
          `<p class="fr-fc-months"><span>${esc(sep)} ${esc(r.months[0])}</span><span>${esc(oct)} ${esc(r.months[1])}</span>` +
          `<span>${esc(nov)} ${esc(r.months[2])}</span></p>` +
          `<p class="fr-fc-note">${esc(r.note)}</p>` +
          (r.given
            ? `<p class="fr-fc-given">${esc(dec)}: ${esc(r.given)}</p>`
            : `<label class="fr-field"><span>${esc(dec)}</span><input type="text" inputmode="decimal" autocomplete="off"` +
              ` data-fc="${esc(r.id)}" value="${esc(typed[r.id] ?? "")}"></label>`) +
          `</li>`,
      )
      .join("");
    el.innerHTML =
      `<div class="fr">${head(d)}<header class="fr-top"><h2>${esc(d.ui.head)}</h2></header>` +
      `<p class="fr-lead">${esc(d.ui.lead)}</p>${note(ctx)}<ol class="fr-fcs">${rows}</ol>` +
      `<button type="button" class="fr-act is-main" data-send>${esc(d.ui.send)}</button></div>`;
    const inputs = [...el.querySelectorAll("[data-fc]")];
    inputs.forEach((i) => i.addEventListener("input", () => (typed[i.dataset.fc] = i.value)));
    wire(el, "[data-send]", () => {
      if (ctx.busy()) return;
      // an empty field is sent as nothing: the engine reads it as no answer
      const values = {};
      for (const i of inputs) {
        const n = numberOf(i.value);
        if (n !== null && n >= 0) values[i.dataset.fc] = n;
      }
      ctx.move("forecast", { values });
    });
  }

  function drawIntro(el, d, ctx) {
    el.innerHTML =
      `<div class="fr fr-intro"><h2>${esc(d.title)}</h2><p class="fr-lead">${esc(d.lead)}</p>` +
      d.body.map((p) => `<p>${esc(p)}</p>`).join("") +
      note(ctx) +
      `<button type="button" class="fr-act is-main fr-start">${esc(d.start)}</button></div>`;
    wire(el, ".fr-start", () => {
      if (!ctx.busy()) ctx.move("start");
    });
  }

  function draw(el, d, ctx) {
    if (d.kind === "intro") return drawIntro(el, d, ctx);
    if (d.kind === "docs") return drawDocs(el, d, ctx);
    if (d.kind === "boss") return drawBoss(el, d, ctx);
    if (d.kind === "forecast") return drawForecast(el, d, ctx);
    el.innerHTML = `<div class="fr fr-intro"><h2>${esc(d.title)}</h2><p class="fr-lead">${esc(d.text)}</p></div>`;
  }

  function reset() {
    openId = null;
    draft = null;
    typed = {};
  }

  // a document sent closes; a refused move keeps it open with its answers
  function moved(choice) {
    if (String(choice).startsWith("set-")) {
      openId = null;
      draft = null;
    }
  }

  window.AveryModules = window.AveryModules || {};
  window.AveryModules["finance-report"] = { draw, moved, reset };
})();
