/* Pediatric Tools: the Vanderbilt form page (index.html on adhd-forms.github.io), for parents and teachers.
   One question per screen, a review screen, then the result as a typed code and a link.
   Answers are kept only in this browser (localStorage, cleared after 29 days or with one button)
   and in links after "#". Nothing is sent to a server. No scores are shown here.
   Chart note: .claude/chart/2026-10-22-vanderbilt-form-pages.md (notes repo). */
(function () {
  "use strict";

  const F = window.PedsVanderbiltForms, C = window.PedsVanderbiltCodes, S = window.PedsVanderbilt;
  const STR = window.PedsVanderbiltStrings || {};
  const LANG = "en";
  const STORE = "peds-tools-vanderbilt-draft";
  const MAX_AGE = 29 * 24 * 60 * 60 * 1000; // 29 days since the last change (owner, 2026-10-29; was 90)
  const $ = id => document.getElementById(id);

  function t(key, vars) {
    let s = (STR[LANG] && STR[LANG][key]) || (STR.en && STR.en[key]) || key;
    Object.keys(vars || {}).forEach(k => { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  document.querySelectorAll("[data-t]").forEach(el => { el.textContent = t(el.dataset.t); });

  // ---------- storage (every access guarded: the page works without it) ----------
  // Two stores: drafts (one per visit and rater) and packets (one per visit, on the parent's phone).
  // savedAt is local only, for the 29-day clear; it never goes into a link.
  const PSTORE = "peds-tools-vanderbilt-packets";
  function loadStore(key) {
    try {
      const all = JSON.parse(localStorage.getItem(key) || "{}");
      const now = Date.now();
      let changed = false;
      Object.keys(all).forEach(k => {
        if (!all[k] || typeof all[k].savedAt !== "number" || now - all[k].savedAt > MAX_AGE) { delete all[k]; changed = true; }
      });
      if (changed) localStorage.setItem(key, JSON.stringify(all));
      return all;
    } catch (e) { return {}; }
  }
  const loadAll = () => loadStore(STORE);
  function getPacket(visit) {
    const p = loadStore(PSTORE)[visit];
    if (!p || p.visit !== visit) return null;
    // Saved data is checked like a link: packed and read again, so only valid values come back.
    try { return C.decode(C.toLink(C.encodePacket(p))).value; } catch (e) { return null; }
  }
  function putPacket(p) {
    try {
      const all = loadStore(PSTORE);
      all[p.visit] = Object.assign({}, p, { savedAt: Date.now() });
      localStorage.setItem(PSTORE, JSON.stringify(all));
    } catch (e) { /* storage off */ }
  }
  function save() {
    if (!st) return;
    try {
      const all = loadAll();
      all[st.visit + ":" + st.slot] = Object.assign({}, st, { savedAt: Date.now() });
      localStorage.setItem(STORE, JSON.stringify(all));
    } catch (e) { /* storage off: keep going */ }
  }

  // ---------- state ----------
  let st = null;        // { visit, kind, slot, step, answers, sideEffects, medication, teacherRole, timeKnown, submitted }
  let returnToReview = false;
  let advance = null;   // pending auto-advance after an answer; Back and Review Questions cancel it
  const formOf = () => F.FORMS[C.formId(st.slot, st.kind)];
  function steps() {
    const list = formOf().items.map(it => ({ item: it }));
    if (st.kind === "followup") F.SIDE_EFFECTS.forEach((text, i) => list.push({ se: i, text: text }));
    return list;
  }
  function answerOf(s) { return s.item ? st.answers[s.item.n] : st.sideEffects[s.se]; }
  function setAnswer(s, v) { if (s.item) st.answers[s.item.n] = v; else st.sideEffects[s.se] = v; }

  // A saved draft is used only if every part of it could have been written by this page.
  function usable(d, visit, kind, slot) {
    if (!d || d.visit !== visit || d.kind !== kind || d.slot !== slot) return false;
    const n = Object.keys(d.answers || {}).length, items = F.FORMS[C.formId(slot, kind)].items;
    if (n !== items.length || items.some(it => d.answers[it.n] === undefined)) return false;
    if (kind === "followup" && (!Array.isArray(d.sideEffects) || d.sideEffects.length !== F.SIDE_EFFECTS.length || d.sideEffects.includes(undefined))) return false;
    const total = n + (kind === "followup" ? F.SIDE_EFFECTS.length : 0);
    if (!(d.step === "setup" || d.step === "review" || (Number.isInteger(d.step) && d.step >= 0 && d.step < total))) return false;
    if (d.comment !== undefined && typeof d.comment !== "string") return false;
    try { C.encodeResult(resultObject(d)); return true; } catch (e) { return false; } // refuses any other bad value
  }

  function begin(visit, kind, slot, paper) {
    $("top-msg").textContent = "";
    returnToReview = false; // a flag left from another form must not carry over
    const saved = loadAll()[visit + ":" + slot];
    if (usable(saved, visit, kind, slot)) st = saved;
    else {
      st = { visit: visit, kind: kind, slot: slot, step: "setup", answers: {}, medication: null, teacherRole: null, timeKnown: null, submitted: false,
        sideEffects: kind === "followup" ? Array(F.SIDE_EFFECTS.length).fill(null) : null };
      formOf().items.forEach(it => { st.answers[it.n] = null; });
    }
    delete st.savedAt;
    if (paper) st.paper = true;
    // Keep the visit in the address (after "#", never sent anywhere) so a reload resumes it.
    const frag = C.toLink(C.encodeInvite({ visit: visit, kind: kind, slot: slot })).split("#")[1];
    if (location.hash.slice(1) !== frag) history.replaceState(null, "", "#" + frag);
    showFooter();
    render();
  }

  // ---------- screens ----------
  let packetVisit = null; // set while the packet screen is shown
  function show(id) {
    // Leaving the packet screen turns the camera off (discharge check, case 9).
    if (id !== "s-packet" && window.PedsVanderbiltParentScan) window.PedsVanderbiltParentScan.stop();
    ["s-start", "s-setup", "s-question", "s-review", "s-done", "s-packet"].forEach(s => { $(s).hidden = s !== id; });
    $("home-btn").hidden = !(id === "s-question" || id === "s-review" || ((id === "s-setup" || id === "s-done") && homePacket()));
    // The guide is for the parent who holds the packet: not for teachers, or a second parent on their own phone.
    $("guide-btn").hidden = !guideFits();
    $("share-panel").hidden = true;
    $("result-box").hidden = true;
  }
  function guideFits() { return !st || st.slot === "P1" || !!homePacket(); }
  // Home (owner, 2026-11-01; replaces the setup screen's "Back to your child's forms"): the packet when this
  // phone holds one for the visit, otherwise the form's first screen. Hidden where it would lead to the same screen.
  function homePacket() { return st && st.slot[0] === "P" && getPacket(st.visit) ? st.visit : null; }
  $("home-btn").addEventListener("click", () => {
    clearTimeout(advance);
    returnToReview = false;
    const v = homePacket();
    if (v) { st = null; return openPacket(v); }
    st.step = "setup"; save(); render();
  });
  function render() {
    if (packetVisit) return renderPacket();
    if (!st) return renderStart();
    if (st.submitted) {
      // A parent's finished form on the phone that holds the packet: show the packet.
      const p = st.slot[0] === "P" && getPacket(st.visit);
      if (p && p.raters[st.slot]) return openPacket(st.visit);
      return renderDone();
    }
    if (st.step === "setup") return renderSetup();
    if (st.step === "review") return renderReview();
    renderQuestion(st.step);
  }

  function pills(box, name, options, current, onPick) {
    box.querySelectorAll("input, label").forEach(e => e.remove());
    options.forEach((o, i) => {
      const id = name + "-" + i;
      const input = document.createElement("input");
      input.type = "radio"; input.name = name; input.id = id; input.checked = current === o.id;
      input.addEventListener("change", () => onPick(o.id));
      const label = document.createElement("label");
      label.htmlFor = id; label.textContent = o.label;
      box.append(input, label);
    });
  }

  let pick = { kind: "initial", slot: "P1" };
  function renderStart() {
    show("s-start");
    pills($("kind-pick"), "kind", [{ id: "initial", label: t("kindInitial") }, { id: "followup", label: t("kindFollowup") }], pick.kind, v => { pick.kind = v; });
    pills($("who-pick"), "who", [{ id: "P1", label: t("slotP1") }, { id: "P2", label: t("slotP2") }], pick.slot, v => { pick.slot = v; });
  }
  $("start-go").addEventListener("click", () => {
    let visit;
    try { visit = C.parseVisitCode($("code-in").value); } catch (e) { $("start-msg").textContent = e.message; return; }
    $("start-msg").textContent = "";
    begin(visit, pick.kind, pick.slot);
  });

  function renderSetup() {
    show("s-setup");
    const form = formOf(), teacher = st.slot[0] === "T";
    $("setup-who").textContent = t("setupWho", { who: t("slot" + st.slot), kind: t(st.kind === "initial" ? "kindInitial" : "kindFollowup"), visit: C.formatVisitCode(st.visit) });
    $("setup-title").textContent = form.title;
    // Teachers: the printed blank for weeks or months is answered by the choice below (directionsNote).
    $("setup-directions").textContent = form.directions.replace(/\s*_+\.$/, "");
    $("teacher-setup").hidden = !teacher;
    if (teacher) {
      pills($("role-pick"), "role", F.TEACHER_ROLES, st.teacherRole, v => { st.teacherRole = v; save(); });
      pills($("time-pick"), "time", F.TIME_KNOWN, st.timeKnown, v => { st.timeKnown = v; save(); });
    }
    $("med-legend").textContent = t("setupMedQuestion", { lead: F.MEDICATION_QUESTION });
    pills($("med-pick"), "med", F.MEDICATION, st.medication, v => { st.medication = v; save(); });
  }
  $("setup-go").addEventListener("click", () => {
    if (st.slot[0] === "T" && (!st.teacherRole || !st.timeKnown)) { $("setup-msg").textContent = t("setupNeedTeacher"); return; }
    if (!st.medication) { $("setup-msg").textContent = t("setupNeedMed"); return; }
    $("setup-msg").textContent = "";
    // Opened from the review screen: go back there (plan review, 2026-10-23).
    st.step = returnToReview ? "review" : 0; returnToReview = false;
    save(); render();
  });

  function sectionFor(s) {
    if (s.se !== undefined) return t("sectionSideEffects") + ": " + formOf().sideEffects.question + " " + formOf().sideEffects.scaleQuestion;
    if (s.item.type === "perf") return s.item.group || t("sectionPerformance");
    return t("sectionSymptoms");
  }
  function scaleFor(s) {
    if (s.se !== undefined) return F.SCALES.sideEffect;
    return s.item.type === "perf" ? F.SCALES.perf : F.SCALES.symptom;
  }
  function renderQuestion(i) {
    show("s-question");
    const list = steps(), s = list[i];
    $("bar").style.width = Math.round(i / list.length * 100) + "%";
    $("progress").textContent = t("progress", { n: i + 1, total: list.length });
    $("section-line").textContent = sectionFor(s);
    $("qtext").textContent = s.item ? s.item.n + ". " + s.item.text : s.text;
    fitQuestion();
    const box = $("answers");
    box.textContent = "";
    scaleFor(s).forEach(o => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = o.label;
      if (answerOf(s) === o.value) b.classList.add("picked");
      b.addEventListener("click", () => {
        setAnswer(s, o.value); save();
        box.querySelectorAll("button").forEach(x => x.classList.toggle("picked", x === b));
        const wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 150;
        clearTimeout(advance);
        advance = setTimeout(() => next(i), wait);
      });
      box.append(b);
    });
    $("qtext").focus();
  }
  // Keeps the answer buttons in one place: the question area has a fixed height, and a long question
  // gets a smaller font (down to 1 rem) until it fits (owner, 2026-10-23). Both follow the text-size setting.
  function fitQuestion() {
    const head = $("qhead"), q = $("qtext");
    const set = size => { q.style.fontSize = "calc(" + size + "rem * var(--tb, 1))"; };
    let size = 1.45;
    set(size);
    while (head.scrollHeight > head.clientHeight + 1 && size > 1.0) { size = Math.round((size - 0.05) * 100) / 100; set(size); }
  }
  ["resize", "peds-text-size"].forEach(ev => addEventListener(ev, () => { if (!$("s-question").hidden) fitQuestion(); }));
  $("q-summary").addEventListener("click", () => { clearTimeout(advance); returnToReview = false; st.step = "review"; save(); render(); });
  function next(i) {
    if (returnToReview || i + 1 >= steps().length) { returnToReview = false; st.step = "review"; }
    else st.step = i + 1;
    save(); render();
  }
  $("q-back").addEventListener("click", () => {
    clearTimeout(advance);
    returnToReview = false;
    st.step = st.step === 0 ? "setup" : st.step - 1;
    save(); render();
  });

  function labelFor(s, v) { const o = scaleFor(s).find(x => x.value === v); return o ? o.label : t("reviewSkippedRow"); }
  // Setup answers the code needs: medication, and for teachers the role and how long they've known the student.
  function setupMissing() { return !st.medication || (st.slot[0] === "T" && (!st.teacherRole || !st.timeKnown)); }
  function leftToAnswer() { return steps().filter(s => answerOf(s) === null).length + (setupMissing() ? 1 : 0); }
  function renderReview() {
    show("s-review");
    const list = steps(), skipped = list.filter(s => answerOf(s) === null).length, left = leftToAnswer();
    const head = $("review-head");
    head.textContent = left ? t("reviewSkipped", { n: left, total: list.length + 1 }) : t("reviewAllDone", { total: list.length });
    head.classList.toggle("warn", left > 0);
    // Every question is required (owner, 2026-10-23): Submit stays off until all are answered.
    $("review-submit").disabled = left > 0;
    $("review-msg").textContent = left ? t("reviewNeedAll", { n: left }) : "";
    $("comment").value = st.comment || "";
    countComment();
    const ul = $("review-list");
    ul.textContent = "";
    if (setupMissing()) {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.classList.add("skipped");
      const n = document.createElement("span"); n.className = "n"; n.textContent = "·";
      const q = document.createElement("span"); q.textContent = t("reviewSetupRow");
      const a = document.createElement("span"); a.className = "a"; a.textContent = t("reviewSkippedRow");
      b.append(n, q, a);
      b.addEventListener("click", () => { returnToReview = true; st.step = "setup"; save(); render(); });
      li.append(b); ul.append(li);
    }
    list.forEach((s, i) => {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button";
      if (answerOf(s) === null) b.classList.add("skipped");
      const n = document.createElement("span"); n.className = "n"; n.textContent = s.item ? s.item.n : "·";
      const q = document.createElement("span"); q.textContent = s.item ? s.item.text : s.text;
      const a = document.createElement("span"); a.className = "a"; a.textContent = labelFor(s, answerOf(s));
      b.append(n, q, a);
      b.addEventListener("click", () => { returnToReview = true; st.step = i; save(); render(); });
      li.append(b); ul.append(li);
    });
  }
  // Comment (owner, 2026-10-24): one optional box at the end of the form, 200 characters at most,
  // counted as String.length like the codes do. Line breaks and tabs become a space; other control and
  // bidi characters (the set the codes refuse) are removed. Nothing is rewritten while an IME composes.
  const COMMENT_MAX = 200;
  function cleanComment(s) { return s.replace(/[\r\n\t\u2028\u2029]+/g, " ").replace(/[\u061C\u200B\u200E\u200F\u2060\uFEFF\u0000-\u001F\u007F-\u009F‪-‮⁦-⁩]/g, ""); }
  // Cut to 200 without leaving half an emoji at the end.
  function cutComment(s) { return cleanComment(s).slice(0, COMMENT_MAX).replace(/[\uD800-\uDBFF]$/, ""); }
  function countComment() { $("comment-count").textContent = t("commentCount", { n: $("comment").value.length, max: COMMENT_MAX }); }
  let composing = false;
  function commentInput() {
    const box = $("comment");
    if (!composing) { const c = cutComment(box.value); if (c !== box.value) box.value = c; }
    if (st) { st.comment = box.value; save(); }
    countComment();
  }
  $("comment").addEventListener("compositionstart", () => { composing = true; });
  $("comment").addEventListener("compositionend", () => { composing = false; commentInput(); });
  $("comment").addEventListener("input", commentInput);

  $("review-submit").addEventListener("click", () => {
    if (leftToAnswer()) return renderReview();
    // Never show a code for answers the scoring would reject.
    const sc = S.score(C.formId(st.slot, st.kind), { answers: st.answers, sideEffects: st.sideEffects, medication: st.medication });
    if (!sc.ok) { $("review-msg").textContent = t("reviewError"); return; }
    $("review-msg").textContent = "";
    st.submitted = true; save();
    // A parent on the phone that holds the packet: add the result to it. Parent 1 starts the packet;
    // a second parent on their own phone (no packet here) gets the done screen to send it back.
    if (st.slot[0] === "P" && (st.slot === "P1" || getPacket(st.visit))) {
      // A paper handout's parent QR: both teachers got a strip, so the packet expects them.
      const p = getPacket(st.visit) || { visit: st.visit, kind: st.kind, sent: st.paper ? ["T1", "T2"] : [], raters: {} };
      const m = C.merge(p, resultObject());
      if (m.ok) { putPacket(m.packet); return openPacket(st.visit, m.message); }
      $("top-msg").textContent = m.message;
    }
    render();
  });
  function resultObject(d) {
    d = d || st;
    return { visit: d.visit, kind: d.kind, slot: d.slot, teacherRole: d.teacherRole, timeKnown: d.timeKnown,
      medication: d.medication, answers: d.answers, sideEffects: d.sideEffects,
      comment: cutComment(d.comment || "").trim() };
  }

  function resultBytes() { return C.encodeResult(resultObject()); }
  function renderDone() {
    show("s-done");
    const bytes = resultBytes();
    $("done-visit").textContent = t("doneVisit", { visit: C.formatVisitCode(st.visit) });
    const r = resultObject();
    $("done-code").textContent = C.toTyped(r); // short code when complete, long one for older drafts
    $("done-link").textContent = C.toLink(bytes);
    // Only the short code leaves the comment out (the long one for older drafts carries it).
    $("done-comment-note").hidden = !(r.comment && C.isComplete(r));
  }
  $("done-copy").addEventListener("click", () => {
    const text = $("done-link").textContent;
    const ok = () => { $("done-copy").textContent = t("doneCopied"); setTimeout(() => { $("done-copy").textContent = t("doneCopy"); }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, () => selectLink());
    else selectLink();
  });
  function selectLink(id) { const r = document.createRange(); r.selectNodeContents($(id || "done-link")); getSelection().removeAllRanges(); getSelection().addRange(r); }

  // Teacher (or a parent on their own phone): send the result back, or print it.
  $("done-send").addEventListener("click", () => {
    const link = C.toLink(resultBytes());
    shareText(t("msgToParent", { visit: C.formatVisitCode(st.visit), link: link }), link);
  });
  $("done-print").addEventListener("click", () => {
    const bytes = resultBytes();
    drawQR($("print-qr"), C.toLink(bytes), t("doneQrLabel"));
    $("print-code").textContent = C.toTyped(resultObject());
    $("print-visit").textContent = t("doneVisit", { visit: C.formatVisitCode(st.visit) });
    document.body.classList.add("print-result");
    // The saved PDF is named after the page title: "ADHD Rating Form (Teacher) 2026-10-23" (owner, 2026-10-23).
    // The date is this device's date and goes only into the file name, never into the answers.
    printTitle = document.title;
    const d = new Date(), date = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    document.title = t("printTitle", { who: t(st.slot[0] === "T" ? "whoTeacher" : "whoParent"), date: date });
    window.print();
  });
  let printTitle = null;
  addEventListener("afterprint", () => {
    document.body.classList.remove("print-result");
    if (printTitle !== null) { document.title = printTitle; printTitle = null; }
  });

  // ---------- QR codes (vendor/qrcode-generator, error correction M, 4-module quiet zone) ----------
  // Returns the QR version, or 0 when the text is too long for any QR code: comments can make a packet
  // that big, and the box then says to use Send or Copy link (owner, 2026-10-24: keep 200 + safety net).
  function drawQR(box, text, label) {
    box.textContent = "";
    let q;
    try { q = qrcode(0, "M"); q.addData(text); q.make(); }
    catch (e) {
      const p = document.createElement("p");
      p.className = "qr-too-long"; p.textContent = t("qrTooLong");
      box.append(p);
      return 0;
    }
    // A PNG, not inline SVG: a phone's forced dark mode recolours SVG fills (the white quiet zone went
    // dark and the code stopped scanning) but leaves pictures alone (owner, 2026-10-29).
    const n = q.getModuleCount(), size = n + 8, k = Math.max(4, Math.ceil(640 / size));
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size * k;
    const g = canvas.getContext("2d");
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, size * k, size * k);
    g.fillStyle = "#000000";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 4) * k, (y + 4) * k, k, k);
    const img = document.createElement("img");
    img.src = canvas.toDataURL("image/png"); img.alt = label;
    img.width = img.height = size * k;
    box.append(img);
    return (n - 17) / 4;
  }

  // The share panel's QR: tap it for full view; a big one gets a hint (owner, 2026-10-24).
  // The same goes for the packet's QR on the forms page (packet-qr-*), shown right away (owner, 2026-11-19).
  let fullText = null, fullLabel = "", fullFrom = "qr-tap";
  const qrText = {};
  function placeQR(ids, text, label) {
    const v = drawQR($(ids.box), text, label);
    qrText[ids.tap] = v ? { text: text, label: label } : null;
    $(ids.tap).disabled = !v;
    if (v) $(ids.tap).setAttribute("aria-label", t("qrFullAria"));
    else $(ids.tap).removeAttribute("aria-label"); // a screen reader then reads the "too much to fit" text
    $(ids.hint).hidden = !v;
    $(ids.large).hidden = v < 25;
  }
  function shareQR(text, label) { placeQR({ box: "qr-box", tap: "qr-tap", hint: "qr-tap-hint", large: "qr-large" }, text, label); }
  // Full view: one history entry with the same address, so Back closes it without reloading the draft.
  // The screen is kept on while it shows, where the phone allows it.
  let wakeLock = null;
  function openFull(e) {
    fullFrom = e.currentTarget.id;
    const q = qrText[fullFrom];
    if (!q) return;
    fullText = q.text; fullLabel = q.label;
    drawQR($("qr-full-box"), fullText, fullLabel);
    $("qr-full").setAttribute("aria-label", fullLabel);
    $("qr-full").hidden = false;
    history.pushState({ qrFull: 1 }, "", location.href);
    $("qr-close").focus();
    if (navigator.wakeLock) navigator.wakeLock.request("screen").then(l => { if ($("qr-full").hidden) l.release(); else wakeLock = l; }, () => {});
  }
  function closeFull() {
    if ($("qr-full").hidden) return;
    $("qr-full").hidden = true;
    $("qr-full-box").textContent = "";
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
    $(fullFrom).focus();
  }
  function leaveFull() { if (history.state && history.state.qrFull) history.back(); else closeFull(); }
  $("qr-tap").addEventListener("click", openFull);
  $("packet-qr-tap").addEventListener("click", openFull);
  $("qr-close").addEventListener("click", leaveFull);
  addEventListener("keydown", e => { if (e.key === "Escape" && !$("qr-full").hidden) leaveFull(); });
  addEventListener("popstate", closeFull);

  // Share sheet when the phone has one; otherwise the panel with a QR of the link and Copy.
  function shareText(text, link) {
    if (navigator.share) { navigator.share({ text: text }).catch(() => {}); return; }
    showPanel(text, link);
  }
  function showPanel(text, link) {
    shareQR(link, t("doneQrLabel"));
    $("share-text").textContent = text;
    $("share-panel").hidden = false;
    $("share-panel").scrollIntoView({ block: "nearest" });
  }
  $("share-copy").addEventListener("click", () => {
    const text = $("share-text").textContent;
    const ok = () => { $("share-copy").textContent = t("doneCopied"); setTimeout(() => { $("share-copy").textContent = t("doneCopy"); }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, () => selectLink("share-text"));
    else selectLink("share-text");
  });
  $("share-close").addEventListener("click", () => { $("share-panel").hidden = true; });

  // ---------- the parent's packet ----------
  const SLOTS = ["P1", "P2", "T1", "T2"];
  function packetLink(p) { return C.toLink(C.encodePacket(p)); }
  function openPacket(visit, message) {
    packetVisit = visit;
    history.replaceState(null, "", "#visit-" + visit); // only the visit code; the answers stay in storage
    render();
    $("top-msg").textContent = message || "";
    $("add-msg").textContent = "";
  }
  function renderPacket() {
    const p = getPacket(packetVisit);
    if (!p) { packetVisit = null; return render(); }
    show("s-packet");
    st = null; showFooterFor(p.kind, "P1");
    $("packet-intro").textContent = t("packetIntro", { visit: C.formatVisitCode(p.visit) });
    placeQR({ box: "packet-qr", tap: "packet-qr-tap", hint: "packet-qr-hint", large: "packet-qr-large" }, packetLink(p), t("packetQrLabel"));
    const ul = $("packet-rows");
    ul.textContent = "";
    SLOTS.forEach(slot => {
      const li = document.createElement("li"), who = document.createElement("span");
      who.className = "who";
      const r = p.raters[slot], sent = p.sent.indexOf(slot) >= 0, name = t("slot" + slot);
      const btn = (key, fn, primary) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn" + (primary ? "" : " secondary"); b.textContent = t(key); b.addEventListener("click", fn); return b; };
      li.append(who);
      if (r) { who.textContent = t("rowDone", { who: C.raterLabel(r) }); who.classList.add("done"); }
      else {
        who.textContent = t(sent ? "rowWaiting" : "rowNotSent", { who: name });
        const invite = () => sendInvite(p, slot);
        if (slot[0] === "P") li.append(btn("fillHere", () => fillHere(p, slot), true), btn(sent ? "resend" : "sendLink", invite));
        else li.append(btn(sent ? "resend" : "send", invite, !sent));
      }
      ul.append(li);
    });
  }
  function sendInvite(p, slot) {
    const link = C.toLink(C.encodeInvite({ visit: p.visit, kind: p.kind, slot: slot }));
    if (p.sent.indexOf(slot) < 0) { p.sent.push(slot); putPacket(p); }
    renderPacket();
    shareText(t(slot[0] === "T" ? "msgTeacher" : "msgParent2", { link: link }), link);
  }
  function fillHere(p, slot) {
    packetVisit = null;
    begin(p.visit, p.kind, slot);
  }
  $("packet-doctor").addEventListener("click", () => {
    const p = getPacket(packetVisit), link = packetLink(p);
    const text = t("msgDoctor", { visit: C.formatVisitCode(p.visit), link: link });
    const steps = $("doctor-steps");
    const done = () => { steps.textContent = t("doctorSteps"); steps.hidden = false; };
    const fallback = () => { steps.textContent = t("copyFallback"); steps.hidden = false; showPanel(text, link); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  });
  // The answer shows right under the Add button (the top of the page is off-screen on a phone).
  $("add-go").addEventListener("click", () => {
    const say = text => { $("add-msg").textContent = text; };
    let d;
    try { d = C.decode($("add-in").value, packetVisit); } catch (e) { return say(e.message); }
    if (d.type === "invite") return say(t("inviteNotResult"));
    const m = C.merge(getPacket(packetVisit), d.value);
    if (m.ok) { putPacket(m.packet); $("add-in").value = ""; renderPacket(); }
    say(m.message + (m.ok && d.short ? " " + t("typedNoComments") : ""));
  });

  // Scan a teacher's (or the other parent's) result QR straight into this packet (owner, 2026-10-23).
  const pScanner = window.PedsVanderbiltScanner.create({
    video: $("p-scan-video"), canvas: $("p-scan-canvas"), panel: $("p-scanner"),
    onText: text => {
      const say = msg => { $("add-msg").textContent = msg; };
      let d;
      try { d = C.decode(text, packetVisit); } catch (e) { return say(e.message); }
      if (d.type === "invite") return say(t("inviteNotResult"));
      const m = C.merge(getPacket(packetVisit), d.value);
      if (m.ok) { putPacket(m.packet); renderPacket(); }
      say(m.message);
      if (m.ok && /results added/.test(m.message)) window.PedsVanderbiltScanner.confetti();
    },
    onError: () => { $("add-msg").textContent = t("cameraNA"); }
  });
  $("packet-scan").addEventListener("click", pScanner.start);
  $("p-scan-stop").addEventListener("click", pScanner.stop);
  window.PedsVanderbiltParentScan = pScanner; // for checks in the console only

  // A results link opened on a phone with no packet for that visit: the parent can start one here.
  let pendingItem = null;
  $("start-packet").addEventListener("click", () => {
    const it = pendingItem;
    const m = C.merge({ visit: it.visit, kind: it.kind, sent: [], raters: {} }, it);
    putPacket(m.packet);
    openPacket(it.visit, m.message);
  });

  $("clear-all").addEventListener("click", () => {
    if (!confirm(t("clearConfirm"))) return;
    try { localStorage.removeItem(STORE); localStorage.removeItem(PSTORE); } catch (e) { /* nothing stored */ }
    st = null; returnToReview = false; packetVisit = null; pendingItem = null;
    history.replaceState(null, "", location.pathname);
    $("top-msg").textContent = t("cleared");
    showFooter(); render();
  });

  // ---------- footer: printed attribution and the rater's disclaimer ----------
  function showFooterFor(kind, slot) {
    const A = F.ATTRIBUTION;
    $("attr").textContent = [A.copyright + ".", A.adaptedFrom, kind === "followup" ? A.sideEffectsFrom : ""].filter(Boolean).join(" ");
    $("disclaimer").textContent = slot && slot[0] === "T" ? A.disclaimer.teacher : A.disclaimer.parent;
  }
  function showFooter() { showFooterFor(st && st.kind, st && st.slot); }

  // ---------- entry from the address ----------
  function fromHash() {
    $("top-msg").textContent = "";
    const h = location.hash;
    st = null; packetVisit = null; pendingItem = null;
    const visitView = /^#visit-([0-9A-Z]{8})$/.exec(h);
    if (visitView) {
      if (getPacket(visitView[1])) return openPacket(visitView[1]);
      history.replaceState(null, "", location.pathname);
    } else if (h.length > 1) {
      try {
        const d = C.decode(h);
        if (d.type === "invite") return begin(d.value.visit, d.value.kind, d.value.slot, !!d.value.paper);
        // A result or packet: add it to this phone's packet for that visit, if there is one.
        const p = getPacket(d.value.visit);
        if (p) {
          const m = C.merge(p, d.value);
          if (m.ok) putPacket(m.packet);
          return openPacket(p.visit, m.message);
        }
        // A clinician's device (PIN already entered here): open the clinic report straight away.
        let clinician = false;
        try { clinician = localStorage.getItem("peds-tools-clinician") === "1"; } catch (e) { /* storage off */ }
        if (clinician) { location.replace("clinic.html" + location.hash); return; }
        $("top-msg").textContent = t("resultLinkNote");
        $("clinic-link").href = "clinic.html" + location.hash;
        pendingItem = d.value;
        showFooter(); render();
        $("result-box").hidden = false;
        return;
      } catch (e) { $("top-msg").textContent = e.message; }
    }
    showFooter(); render();
  }
  // Page-load intro (index.html, CSS-run): a tap or any key skips it; removed once it has faded.
  const intro = $("intro"), introRuns = intro && getComputedStyle(intro).display !== "none";
  if (intro && !introRuns) intro.remove(); // reduced motion: no intro, so no key or tap may wait to end it
  if (introRuns) {
    const endIntro = () => { intro.remove(); removeEventListener("keydown", endIntro); setTimeout(firstGuide, 0); };
    intro.addEventListener("animationend", e => { if (e.target === intro) endIntro(); });
    intro.addEventListener("click", endIntro);
    addEventListener("keydown", endIntro);
  }

  // The guide opens by itself once, after the intro: on a parent's form or the plain start screen. Not on results
  // links, a packet, a link that didn't work, or a clinician's device.
  const plainStart = location.hash.length < 2;
  function firstGuide() {
    let clinician = false;
    try { clinician = localStorage.getItem("peds-tools-clinician") === "1"; } catch (e) { /* storage off */ }
    if (!clinician && (st ? guideFits() : plainStart)) window.PedsVanderbiltGuide.openFirstTime();
  }

  addEventListener("hashchange", fromHash);
  loadAll(); loadStore(PSTORE); // run the 29-day clear on drafts and packets
  fromHash();
  if (!introRuns) firstGuide();
  if (window.PedsShared) window.PedsShared.init();
})();
