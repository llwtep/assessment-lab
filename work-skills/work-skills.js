// The drawing script of «Рабочие навыки» (shared/src/services/assessment/README.md, «The drawing script»). The page that
// plays a module hands it each screen the engine made; this script draws it and hands one move back through `ctx.move`.
// It asks nothing of the network, stores nothing and goes nowhere. It knows no answer: the key stays in the engine, on
// the server. Every answer is a plain button that can be changed until «Дальше», so it works by tap, by mouse and by
// keyboard alone (A5). The look is in work-skills.css, under .ws.
(() => {
  "use strict";

  const ESCAPED = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESCAPED[c]);

  const nextButton = (text, off) =>
    `<button type="button" class="ws-next"${off ? " disabled" : ""}>${esc(text)}</button>`;
  const rulesCard = (rules) =>
    `<section class="ws-card ws-rules"><h3>${esc(rules.title)}</h3>` +
    `<ol>${rules.items.map((r) => `<li>${esc(r)}</li>`).join("")}</ol></section>`;
  const heads = (columns) => `<div class="ws-heads">${columns.map((c) => `<span>${esc(c)}</span>`).join("")}</div>`;
  const heading = (text) => `<h2 tabindex="-1">${esc(text)}</h2>`;

  // The bar on top: the part, the task, and one mark per task, with the ones behind filled in.
  function top(d) {
    if (!d.head) return `<header class="ws-top"><div class="ws-where"><b>${esc(d.title)}</b></div></header>`;
    const { name, part, task, bar, done } = d.head;
    let n = 0;
    const marks = bar
      .map(
        (size) =>
          `<span>${Array.from({ length: size }, () => `<i class="${n++ < done ? "on" : ""}"></i>`).join("")}</span>`,
      )
      .join("");
    return (
      `<header class="ws-top"><div class="ws-where"><b>${esc(name)}</b><small>${esc(task ? `${part} · ${task}` : part)}</small></div>` +
      `<div class="ws-bar" aria-hidden="true">${marks}</div></header>`
    );
  }

  function frame(el, d, ctx, body) {
    const note = ctx.note ? `<p class="ws-note" role="alert">${esc(ctx.note)}</p>` : "";
    el.innerHTML = `<section class="ws">${top(d)}<div class="ws-in ws-${d.kind}">${note}${body}</div></section>`;
    // a new screen starts at its top, and its heading is what a screen reader says first
    for (let box = el; box; box = box.parentElement) if (box.scrollTop > 0) box.scrollTop = 0;
    el.querySelector("h2")?.focus({ preventScroll: true });
  }

  const onNext = (el, ctx, send) =>
    el.querySelector(".ws-next").addEventListener("click", () => {
      if (!ctx.busy()) send();
    });

  // ---------------------------------------------------------------- pages with nothing to answer

  function drawStart(el, d, ctx) {
    const text = d.text.map((t) => `<p>${esc(t)}</p>`).join("");
    frame(el, d, ctx, `${heading(d.title)}<div class="ws-card">${text}</div>${nextButton(d.ui.begin)}`);
    onNext(el, ctx, () => ctx.move("go"));
  }

  function drawIntro(el, d, ctx) {
    const sample = d.sample
      ? `<div class="ws-card"><h3>${esc(d.sample.title)}</h3><p>${esc(d.sample.text)}</p><p><b>${esc(d.sample.answer)}</b></p></div>`
      : "";
    const body = `${heading(d.name)}<p>${esc(d.how)}</p>${d.rules ? rulesCard(d.rules) : ""}${sample}`;
    frame(el, d, ctx, body + nextButton(d.ui.begin));
    onNext(el, ctx, () => ctx.move("go"));
  }

  // ---------------------------------------------------------------- the tasks

  const option = (id, text) =>
    `<button type="button" class="ws-option" data-id="${esc(id)}" aria-pressed="false">${esc(text)}</button>`;

  // Lights the picked buttons and opens «Дальше» once there is an answer.
  function light(el, isOn, ready) {
    el.querySelectorAll("[data-id]").forEach((b) => b.setAttribute("aria-pressed", String(isOn(b))));
    el.querySelector(".ws-next").disabled = !ready;
  }
  const onPick = (el, pick) =>
    el.querySelectorAll("[data-id]").forEach((b) => b.addEventListener("click", () => pick(b)));

  // The rules, the case, and one action to pick.
  function drawCase(el, d, ctx) {
    const facts = d.card.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
    const body =
      `<div>${rulesCard(d.rules)}</div><div><section class="ws-card"><h3>${esc(d.card.title)}</h3><dl>${facts}</dl></section>` +
      `${heading(d.prompt)}<div class="ws-options ws-two">${d.options.map((o) => option(o.id, o.text)).join("")}</div>` +
      `${nextButton(d.ui.next, true)}</div>`;
    frame(el, d, ctx, body);
    let picked = null;
    onPick(el, (b) => {
      picked = b.dataset.id;
      light(el, (x) => x.dataset.id === picked, true);
    });
    onNext(el, ctx, () => ctx.move(picked));
  }

  // Two papers line by line: mark the lines that differ, or say that all of them match.
  function drawTable(el, d, ctx) {
    const rows = d.rows
      .map(
        (r) =>
          `<button type="button" class="ws-line" data-id="${esc(r.id)}" aria-pressed="false"><small>${esc(r.name)}</small>` +
          `<span>${esc(r.paper)}</span><span>${esc(r.label)}</span></button>`,
      )
      .join("");
    const same = `<div class="ws-options">${option("", d.same)}</div>`;
    frame(el, d, ctx, heading(d.prompt) + heads(d.columns) + rows + same + nextButton(d.ui.next, true));
    let marked = new Set();
    let allSame = false;
    onPick(el, (b) => {
      const id = b.dataset.id;
      if (id === "") {
        allSame = !allSame;
        marked = new Set();
      } else {
        allSame = false;
        if (!marked.delete(id)) marked.add(id);
      }
      light(el, (x) => (x.dataset.id === "" ? allSame : marked.has(x.dataset.id)), allSame || marked.size > 0);
    });
    onNext(el, ctx, () => {
      if (allSame) ctx.move("same");
      else ctx.move(null, { values: Object.fromEntries([...marked].map((id) => [id, 1])) });
    });
  }

  // A situation and four actions: each is allowed or not.
  function drawScene(el, d, ctx) {
    const answer = (id, value, text) =>
      `<button type="button" class="ws-mark is-${value ? "yes" : "no"}" data-id="${esc(id)}" data-value="${value}" aria-pressed="false">${esc(text)}</button>`;
    const deeds = d.options
      .map(
        (o) =>
          `<div class="ws-deed" role="group" aria-label="${esc(o.text)}"><p>${esc(o.text)}</p>` +
          `<div>${answer(o.id, 1, d.yes)}${answer(o.id, 0, d.no)}</div></div>`,
      )
      .join("");
    frame(
      el,
      d,
      ctx,
      `<p class="ws-card ws-story">${esc(d.text)}</p>${heading(d.prompt)}${deeds}${nextButton(d.ui.next, true)}`,
    );
    const values = {};
    onPick(el, (b) => {
      values[b.dataset.id] = Number(b.dataset.value);
      const ready = d.options.every((o) => o.id in values);
      light(el, (x) => values[x.dataset.id] === Number(x.dataset.value), ready);
    });
    onNext(el, ctx, () => ctx.move(null, { values }));
  }

  const DRAWN = { start: drawStart, intro: drawIntro, case: drawCase, table: drawTable, scene: drawScene };

  function draw(el, d, ctx) {
    if (DRAWN[d.kind]) return DRAWN[d.kind](el, d, ctx);
    frame(el, d, ctx, heading(d.text));
  }

  window.AveryModules = window.AveryModules || {};
  window.AveryModules["work-skills"] = { draw, moved: () => {}, reset: () => {} };
})();
