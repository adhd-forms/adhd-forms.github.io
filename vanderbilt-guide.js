/* Pediatric Tools: the "How it works" guide on the Vanderbilt form page (index.html), for the parent.
   Five slides, each a drawing and a short text (words in vanderbilt-strings-en.js, look in index.html).
   It never touches the answers, the packet or the address. The only thing it saves is a "seen" flag.
   The QR code in the drawings is made up and holds nothing. */
(function () {
  "use strict";

  const SEEN = "peds-tools-vanderbilt-guide-seen";
  const $ = id => document.getElementById(id);
  const STR = window.PedsVanderbiltStrings.en;
  const t = (key, vars) => Object.keys(vars || {}).reduce((s, k) => s.split("{" + k + "}").join(vars[k]), STR[key]);

  // ---------- drawings: shared parts ----------
  // People are drawn around the middle of the head (0,0) and run off the bottom of the picture.
  const at = (x, y, body, more) => '<g transform="translate(' + x + " " + y + ")" + (more || "") + '">' + body + "</g>";
  const HEAD = '<path class="g-skin" d="M-7 14h14v18h-14z"/><circle class="g-skin" r="20"/>';
  const FACE = '<circle class="g-ink" cx="-7" cy="1" r="2"/><circle class="g-ink" cx="7" cy="1" r="2"/><path class="g-line" d="M-6 9q6 5 12 0"/>';
  const BODY = "M-34 130V52q0-20 20-22h28q20 2 20 22V130z";
  const PARENT_HEAD = '<path class="g-hair" d="M-24 20V-4a24 24 0 0 1 48 0V20q-8 5-14 0H-10q-6 5-14 0z"/>' + HEAD +
    '<path class="g-hair" d="M-20-2q4-18 20-18t20 18q-14 1-22-9-6 8-18 9z"/>' + FACE;
  const TEACHER_HEAD = '<circle class="g-hair" cy="-25" r="9"/>' + HEAD +
    '<path class="g-hair" d="M-20.5-1q-1-20 20.5-20t20.5 20q-5-10-20.5-10t-20.5 10z"/>' + FACE +
    '<g class="g-line"><circle cx="-7.5" cy="1" r="6"/><circle cx="7.5" cy="1" r="6"/><path d="M-1.5 1h3"/></g>';
  const DOCTOR_HEAD = HEAD + '<path class="g-hair" d="M-20.5 0q-3-22 18-23 20-1 23 23-5-2-6-9-14 2-22-4-3 9-13 13z"/>' + FACE;
  const parent = (x, y) => at(x, y, '<path class="g-red" d="' + BODY + '"/>' + PARENT_HEAD);
  const teacher = (x, y) => at(x, y, '<path class="g-blue" d="' + BODY + '"/><path class="g-white" d="M-12 30L0 46 12 30z"/>' + TEACHER_HEAD);
  const doctor = (x, y) => at(x, y, '<path class="g-white" d="' + BODY + '"/><path class="g-teal" d="M-12 30L0 62 12 30z"/><path class="g-line" d="M0 62V130"/>' +
    '<path class="g-tube" d="M-15 31q-3 26 6 32t9 12M15 31q3 26-6 32"/><circle class="g-gray" cx="0" cy="80" r="6"/>' + DOCTOR_HEAD);
  // An arm: a dark thick line with the sleeve colour on top, and a hand at its end.
  const arm = (d, sleeve, hx, hy) => '<path class="g-arm" d="' + d + '"/><path class="g-sleeve ' + sleeve + '" d="' + d + '"/><circle class="g-skin" cx="' + hx + '" cy="' + hy + '" r="8"/>';
  const phone = (x, y, s, screen, tilt) => '<g transform="translate(' + x + " " + y + ") rotate(" + (tilt || 0) + ") scale(" + s + ')">' +
    '<rect class="g-ink" x="-26" y="-48" width="52" height="96" rx="8"/><rect class="g-screen" x="-21" y="-41" width="42" height="80" rx="2"/>' +
    '<path class="g-notch" d="M-5 43.500h10"/>' + screen + "</g>";
  // A made-up code: three corner squares and loose dots, 30 x 30 around (0,0).
  const EYE = (x, y) => '<path class="g-ink" d="M' + x + " " + y + 'h10v10h-10zM' + (x + 2) + " " + (y + 2) + 'v6h6v-6z" fill-rule="evenodd"/><path class="g-ink" d="M' + (x + 3.5) + " " + (y + 3.5) + 'h3v3h-3z"/>';
  const CODE = EYE(-15, -15) + EYE(5, -15) + EYE(-15, 5) +
    '<path class="g-ink" d="M-3-15h3v3h-3zM0-9h3v3h-3zM-3-6h3v3h-3zM-15-3h3v3h-3zM-9 0h3v3h-3zM-3 0h6v3h-6zM6-2h3v3h-3zM12 0h3v3h-3zM9 4h3v3h-3zM-2 6h3v3h-3zM2 11h3v4h-3zM6 8h3v3h-3zM12 9h3v6h-3zM8 13h3v2h-3z"/>';
  const code = (x, y, s) => at(x, y, '<g transform="scale(' + s + ')"><path class="g-screen" d="M-18-18h36v36h-36z"/>' + CODE + "</g>");
  const check = (x, y, s) => '<path class="g-check" transform="translate(' + x + " " + y + ") scale(" + s + ')" d="M-5 0l4 4 7-9"/>';
  const row = (y, on) => '<rect class="g-box" x="-16" y="' + (y - 5) + '" width="10" height="10" rx="1.5"/><path class="g-text" d="M0 ' + y + 'h15"/>' + (on ? check(-11, y, 0.9) : "");
  const FORM = n => [-28, -10, 8, 26].map((y, i) => row(y, i < n)).join("");
  // A chain link in a speech bubble: "a link in a message".
  const CHAIN = '<g class="g-chain" transform="rotate(-35)"><rect x="-15" y="-5" width="17" height="10" rx="5"/><rect x="-2" y="-5" width="17" height="10" rx="5"/></g>';
  const bubble = (x, y, tail) => at(x, y, '<path class="g-white" d="M-22-17h44q6 0 6 6v18q0 6-6 6' + (tail > 0 ? "h-4l4 10-16-10H-22" : "H-2l-16 10 4-10h-8") + 'q-6 0-6-6v-18q0-6 6-6z"/><g transform="translate(0 -2)">' + CHAIN + "</g>");
  const arrow = (d, tip) => '<path class="g-arrow" d="' + d + '"/><path class="g-tip" d="' + tip + '"/>';

  // The parent's phone with both forms in: a small head and a check mark for each.
  const PACKET = [[-20, PARENT_HEAD], [18, TEACHER_HEAD]].map(([y, head]) => '<rect class="g-row" x="-18.5" y="' + (y - 15) + '" width="37" height="30" rx="3"/>' +
    at(-8, y + 1, head, " scale(.38)") + check(10, y + 1, 1)).join("");

  // Between two ways to do the same thing: one or the other, not both.
  const or = (x, y) => at(x, y, '<path class="g-or-line" d="M-32 0h64"/><rect class="g-ink" x="-15" y="-11" width="30" height="22" rx="11"/><text class="g-or" y="5">' + t("guideOr") + "</text>");

  const SLIDES = [
    // 1. The parent points a phone at the code on the handout.
    '<g transform="rotate(4 238 112)"><rect class="g-white" x="188" y="34" width="100" height="152" rx="3"/><path class="g-text" d="M204 52h68M204 156h68M204 168h46"/>' + code(238, 104, 1.9) + "</g>" +
    '<path class="g-beam" d="M160 92L200 66V146L160 122z"/>' +
    parent(66, 90) + phone(146, 108, 0.82, code(0, -2, 0.98), 0) + arm("M92 146q18 22 36 2", "s-red", 128, 140),
    // 2. The parent taps the answers on the form.
    parent(76, 90) + phone(222, 110, 1.95, FORM(2), 0) + arm("M102 148q34 44 84 14", "s-red", 188, 160),
    // 3. Two ways to the teacher: the printed code, or a link from the phone.
    '<rect class="g-white" x="112" y="22" width="52" height="62" rx="2"/>' + code(138, 48, 1) + '<path class="g-text" d="M121 75h34"/>' +
    arrow("M174 44q50 0 68 20", "M249 57l1 20-18-9z") + bubble(148, 124, -1) + arrow("M182 134h10", "M189 125l12 9-12 9z") +
    or(196, 87) + parent(54, 96) + arm("M78 146q20-10 30-54", "s-red", 111, 84) + phone(108, 152, 0.5, "", 0) + arm("M34 158q26 40 66 16", "s-red", 105, 172) +
    teacher(277, 96) + phone(225, 142, 0.82, FORM(2), 0) + arm("M261 150q0 40-20 28", "s-blue", 237, 174),
    // 4. The teacher's results come back as a link or a printed code: both forms are on the parent's phone.
    parent(48, 96) + phone(136, 112, 1.5, PACKET, 0) + arm("M70 150q0 40 24 24", "s-red", 97, 170) +
    or(217, 95) + teacher(284, 100) + bubble(228, 48, 1) + arrow("M194 46h-4", "M192 37l-13 9 13 9z") +
    '<rect class="g-white" x="205" y="118" width="46" height="58" rx="2"/><path class="g-text" d="M213 167h30"/>' + code(228, 142, 0.95) +
    arrow("M199 146h-6", "M194 137l-13 9 13 9z") + arm("M268 154q0 38-18 26", "s-blue", 247, 176),
    // 5. The doctor gets the code on the phone at the visit, or a link in a message.
    '<rect class="g-white" x="276" y="10" width="34" height="34" rx="4"/><path class="g-cross" d="M293 17v20M283 27h20"/>' +
    parent(58, 92) + doctor(268, 98) + bubble(136, 36, -1) + arrow("M172 34q48 0 64 22", "M243 49l1 20-18-9z") +
    or(208, 92) + phone(146, 132, 1.1, code(0, -1, 1.05), 0) + arm("M84 150q14 30 32 10", "s-red", 117, 160) +
    arrow("M182 132h14", "M193 123l14 9-14 9z") + arm("M246 156q-14 20-24-4", "s-white", 221, 146)
  ];

  // ---------- the dialog ----------
  const box = $("guide"), slides = $("guide-slides");
  let now = 0;
  SLIDES.forEach((art, i) => {
    const slide = document.createElement("div");
    slide.className = "guide-slide";
    slide.innerHTML = '<svg viewBox="0 0 320 210" role="img">' + art + "</svg><p></p>";
    slide.firstChild.setAttribute("aria-label", t("guideAlt" + (i + 1)));
    slide.lastChild.textContent = t("guideText" + (i + 1));
    slides.append(slide);
  });
  function go(i) {
    now = Math.min(SLIDES.length - 1, Math.max(0, i));
    [...slides.children].forEach((s, n) => { s.classList.toggle("on", n === now); });
    $("guide-count").textContent = t("guideCount", { n: now + 1, total: SLIDES.length });
    $("guide-back").disabled = now === 0;
    $("guide-next").textContent = t(now === SLIDES.length - 1 ? "guideStart" : "guideNext");
    slides.scrollTop = 0;
  }
  function open() {
    if (box.open) return;
    try { localStorage.setItem(SEEN, "1"); } catch (e) { /* storage off: it opens again next time */ }
    go(0);
    if (box.showModal) box.showModal(); else box.setAttribute("open", "");
    document.documentElement.classList.add("guide-open");
    $("guide-title").focus();
  }
  function closed() { document.documentElement.classList.remove("guide-open"); }
  function close() {
    if (box.close) box.close(); else { box.removeAttribute("open"); closed(); }
  }
  box.addEventListener("close", closed);
  $("guide-btn").addEventListener("click", open);
  $("guide-close").addEventListener("click", close);
  $("guide-back").addEventListener("click", () => go(now - 1));
  $("guide-next").addEventListener("click", () => { if (now === SLIDES.length - 1) close(); else go(now + 1); });
  box.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") go(now + 1);
    else if (e.key === "ArrowLeft") go(now - 1);
  });

  // Swipe: one finger, mostly sideways. A touch that starts at the screen's edge is left to the phone (Safari's Back).
  let from = null;
  box.addEventListener("touchstart", e => {
    const p = e.touches[0];
    from = e.touches.length === 1 && p.clientX > 24 && p.clientX < innerWidth - 24 ? { x: p.clientX, y: p.clientY } : null;
  }, { passive: true });
  box.addEventListener("touchcancel", () => { from = null; });
  box.addEventListener("touchend", e => {
    if (!from) return;
    const p = e.changedTouches[0], dx = p.clientX - from.x, dy = p.clientY - from.y;
    from = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(now + (dx < 0 ? 1 : -1));
  });

  function openFirstTime() {
    let seen = false;
    try { seen = localStorage.getItem(SEEN) === "1"; } catch (e) { /* storage off */ }
    if (!seen) open();
  }
  window.PedsVanderbiltGuide = { openFirstTime: openFirstTime };
})();
