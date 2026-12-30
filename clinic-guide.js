/* The "How it works" guide on the clinic page (clinic.html), for the clinician (owner, 2026-12-30).
   Five slides, each a drawing and a short text (look in clinic.html). It opens only from its button, never by
   itself, and it saves nothing and never touches the results or the address.
   The drawing style follows vanderbilt-guide.js. The QR code, visit code and scores in the drawings are made up. */
(function () {
  "use strict";

  const $ = id => document.getElementById(id);

  // ---------- drawings: parts copied from vanderbilt-guide.js, so both guides look like one set ----------
  // Flat shapes, no outlines, one set of colours. People are drawn facing right around the middle of the
  // head (0,0) and run off the bottom of the picture; a dir of -1 turns them to the left.
  const INK = "#232323", RED = "#E5484D", WHITE = "#FFFFFF", GRAY = "#A1A1AA", PALE = "#E4E4E7", GREEN = "#6FA79A", BLUE = "#4F7396";
  const fill = (d, c) => '<path d="' + d + '" fill="' + c + '"/>';
  const line = (d, c, w) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>';
  const dot = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
  const rect = (x, y, w, h, r, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + c + '"/>';
  const at = (x, y, body, more) => '<g transform="translate(' + x + " " + y + ")" + (more || "") + '">' + body + "</g>";
  const text = (x, y, size, words, c) => '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + c + '" text-anchor="middle">' + words + "</text>";

  const PARENT = { skin: "#D29A73", shade: "#BC835D", top: RED, sleeve: "#C93A40", hair: "#3B2A24" };
  const TEACHER = { skin: "#8F5E40", shade: "#794C32", top: BLUE, sleeve: "#3F5F7E", hair: "#1F1B1A" };
  const DOCTOR = { skin: "#EBC19C", shade: "#D7A67E", top: WHITE, sleeve: "#E3E8EC", hair: "#7B7F86" };

  // Behind the head, then neck, head and ear, then the face, then what lies over it.
  const head = (who, back, over) => (back || "") + fill("M-10 10h18v24q-9 9-18 0z", who.shade) +
    fill("M-19-6q0-17 19-17t20 17v10q0 21-17 21-22 0-22-23z", who.skin) + dot(-17, 3, 5, who.skin) +
    dot(4, 0, 2.3, INK) + dot(15, 0, 2.3, INK) + line("M0-6q4-4 8-1M12-7q4-3 7 1", who.hair, 1.8) + line("M11 2l3 6h-4", who.shade, 2) +
    line("M3 13q6 6 12 0", INK, 2) + (over || "");
  const parentHead = head(PARENT, fill("M-27 30Q-32-32 2-31 26-31 24-6L10 30z", PARENT.hair),
    fill("M-24 2Q-28-30 2-30 27-30 23-4 17-16 4-19-6-8-17-5q-1 14 2 33l-11 2z", PARENT.hair));
  const teacherHead = head(TEACHER, dot(-15, -29, 11, TEACHER.hair) + fill("M-24 8Q-28-29 2-29 24-28 22-4z", TEACHER.hair),
    fill("M-21 0Q-25-29 2-29 25-28 21-5 13-15-2-15-14-13-15-2z", TEACHER.hair) +
    '<g fill="none" stroke="#F2C14E" stroke-width="2"><circle cx="3" cy="0" r="6.5"/><circle cx="16.5" cy="0" r="5.5"/><path d="M-3.500-1L-15 1"/></g>');
  const doctorHead = head(DOCTOR, "",
    fill("M-21 4Q-27-20-12-27 4-36 19-26 26-20 21-8 14-14 8-17-4-12-14-13-15-4-17 4z", DOCTOR.hair));

  const TORSO = "M-46 150V74Q-46 42-12 34q10 6 22 0 32 8 32 38v78z";
  const parentBody = fill(TORSO, PARENT.top) + line("M-13 35q12 11 24 0", PARENT.sleeve, 5);
  const teacherBody = fill(TORSO, TEACHER.top) + fill("M-12 34L0 66 11 34q-11 6-23 0z", WHITE) + line("M0 66V150", TEACHER.sleeve, 2) + dot(4, 84, 2, WHITE) + dot(4, 104, 2, WHITE);
  const doctorBody = fill(TORSO, DOCTOR.top) + fill("M-12 34L2 80 11 34q-11 6-23 0z", GREEN) + line("M2 80V150M-12 34L-20 56 2 80 18 54 11 34", "#C3CCD3", 2) +
    line("M-15 38q-6 34 8 42M14 37q8 26 0 40", INK, 3) + dot(14, 80, 5, INK) + dot(14, 80, 2.2, GRAY);
  const person = (x, y, dir, body, face) => at(x, y, body + face, " scale(" + dir + " 1)");
  const parent = (x, y) => person(x, y, 1, parentBody, parentHead);
  const teacher = (x, y) => person(x, y, -1, teacherBody, teacherHead);
  const doctor = (x, y, dir) => person(x, y, dir, doctorBody, doctorHead);

  // The arm in front, bent at the elbow, holding a phone or a chart: fingers behind it, thumb over its edge.
  const holding = (x, y, dir, who, thing) => at(x, y, line("M-34 72Q-44 122-20 126 4 128 24 116", who.sleeve, 19) + line("M12 121L24 116", who.skin, 12) +
    rect(16, 106, 24, 19, 8, who.skin), " scale(" + dir + " 1)") + thing + at(x, y, line("M20 119L28 112", who.skin, 7), " scale(" + dir + " 1)");
  // The arm in front, pointing at a screen; the hand is at (hx,hy), the fingertip 27 further on and 22 up.
  const pointing = (x, y, dir, who, hx, hy) => at(x, y, line("M-34 72C-46 134 " + (hx - 50) + " " + (hy + 34 + hx * .3) + " " + (hx - 10) + " " + (hy + 8), who.sleeve, 19) +
    line("M" + (hx - 13) + " " + (hy + 10) + "L" + (hx - 3) + " " + (hy + 2), who.skin, 12) +
    at(hx, hy, rect(-12, -9, 24, 18, 8, who.skin), " rotate(-38)") + line("M" + (hx + 3) + " " + (hy - 4) + "l24-18", who.skin, 8), " scale(" + dir + " 1)");

  const phone = (x, y, k, screen) => at(x, y, rect(-26, -48, 52, 96, 9, INK) + rect(-22, -43, 44, 86, 5, WHITE) + rect(-7, -43, 14, 3.5, 1.7, INK) + screen, " scale(" + k + ")");
  // The clinic computer, with a camera over the screen. The screen is 122 x 84 around (0,0).
  const computer = (x, y, k, screen) => at(x, y, fill("M-12 48h24l5 22h-34z", GRAY) + rect(-32, 68, 64, 6, 3, INK) + rect(-68, -51, 136, 100, 7, INK) + rect(-61, -42, 122, 84, 3, WHITE) + dot(0, -46.5, 1.8, GRAY) + screen, " scale(" + k + ")");

  // A made-up code: three corner squares and loose dots, 30 x 30 around (0,0). It holds nothing.
  const EYE = (x, y) => '<path d="M' + x + " " + y + "h10v10h-10zM" + (x + 2) + " " + (y + 2) + "v6h6v-6zM" + (x + 3.5) + " " + (y + 3.5) + 'h3v3h-3z" fill-rule="evenodd"/>';
  const CODE = '<g fill="' + INK + '">' + EYE(-15, -15) + EYE(5, -15) + EYE(-15, 5) +
    '<path d="M-3-15h3v3h-3zM0-9h3v3h-3zM-3-6h3v3h-3zM-15-3h3v3h-3zM-9 0h3v3h-3zM-3 0h6v3h-6zM6-2h3v3h-3zM12 0h3v3h-3zM9 4h3v3h-3zM-2 6h3v3h-3zM2 11h3v4h-3zM6 8h3v3h-3zM12 9h3v6h-3zM8 13h3v2h-3z"/></g>';
  const code = (x, y, k) => at(x, y, CODE, " scale(" + k + ")");
  const corners = (x, y, r, w) => at(x, y, line("M" + -r + " " + (-r + 8) + "v-8h8M" + (r - 8) + " " + -r + "h8v8M" + r + " " + (r - 8) + "v8h-8M" + (-r + 8) + " " + r + "h-8v-8", RED, w));
  const tick = (x, y, k) => at(x, y, line("M-5 0l4 4 7-9", RED, 3), " scale(" + k + ")");
  const FORM = rect(-16, -34, 22, 4, 2, GRAY) + [-22, -9, 4].map((y, i) => '<rect x="-16" y="' + (y - 4) + '" width="9" height="9" rx="2" fill="none" stroke="' + INK + '" stroke-width="1.5"/>' +
    rect(-2, y - 1.5, 18, 4, 2, PALE) + (i < 2 ? tick(-12, y + 1, 0.8) : "")).join("") + rect(-16, 22, 32, 12, 3, INK) + rect(-8, 26.5, 16, 3, 1.5, WHITE);
  const LINK = '<g fill="none" stroke="' + INK + '" stroke-width="3.5" transform="rotate(-35)"><rect x="-17" y="-5.5" width="19" height="11" rx="5.5"/><rect x="-2" y="-5.5" width="19" height="11" rx="5.5"/></g>';
  const message = (x, y) => at(x, y, fill("M-20-20h40q9 0 9 9v20q0 9-9 9h-24l-14 11v-11h-2q-9 0-9-9v-20q0-9 9-9z", WHITE)) + at(x, y - 1, LINK);
  const arrow = (d, x, y, turn) => line(d, INK, 4) + at(x, y, fill("M8 0L-6-8v16z", INK), " rotate(" + turn + ")");
  const or = y => at(160, y, '<path d="M-34 0h68" stroke="' + GRAY + '" stroke-width="2" stroke-dasharray="2 5"/>' + rect(-17, -11, 34, 22, 11, INK) +
    '<text y="5" font-size="16" fill="' + WHITE + '" text-anchor="middle"><tspan font-family="Georgia, \'Times New Roman\', serif">or</tspan></text>');
  const spot = (x, c) => dot(x, 112, 84, c);
  const cross = x => at(x, 26, rect(-13, -13, 26, 26, 6, WHITE) + line("M0-7V7M-7 0H7", RED, 5));
  const ROOM = spot(48, "#F6DCDC"), SCHOOL = spot(272, "#D8E3EC"), CLINIC = spot(272, "#D5E8E3") + cross(300);

  // The visit code, marked the same way on the handout and in the chart.
  const visit = (y, size) => rect(-3 * size, y - .82 * size, 6 * size, 1.64 * size, 4, "#F9D5D6") + text(0, y + .36 * size, size, "7KQ4-M9XD", INK);
  const face = (x, y, k, dir, h) => at(x, y, h, " scale(" + dir * k + " " + k + ")");
  // One finished form in slide 4: who filled it out, and check marks.
  const done = (y, dir, h) => at(40, y, rect(-28, -38, 56, 76, 4, WHITE) + face(0, -12, .5, dir, h) + [18, 29].map(r => tick(-14, r, .8) + rect(-4, r - 2, 22, 4, 2, PALE)).join(""));
  // A score as a bar: n of w filled.
  const bar = (x, y, w, n, c) => rect(x, y, w, 6, 3, PALE) + rect(x, y, n, 6, 3, c);
  // Slide 2: an eye crossed out, next to the scores.
  const HIDDEN = line("M-13 0Q0-14 13 0 0 14-13 0z", INK, 3) + dot(0, 0, 4.2, INK) + line("M-11 11L11-11", WHITE, 6.5) + line("M-11 11L11-11", RED, 3);

  const SLIDES = [
    ["A doctor hands a parent a printed handout with QR codes and holds a chart with the same visit code written in it.",
      "Print the handouts on this page and give each family one. Write its visit code in the chart.",
      ROOM + CLINIC + parent(48, 74) + line("M252 126Q226 132 208 114", WHITE, 19) + doctor(272, 74, -1) + line("M208 112L196 102", DOCTOR.skin, 12) + rect(170, 84, 28, 22, 9, DOCTOR.skin) +
      line("M14 146Q16 188 54 180 78 174 91 152", PARENT.sleeve, 19) + line("M86 158L97 145", PARENT.skin, 12) + rect(89, 120, 26, 27, 9, PARENT.skin) +
      at(142, 80, rect(-40, -60, 80, 120, 4, WHITE) + visit(-43, 11) + code(0, -10, 1.25) + rect(-28, 17, 56, 4, 2, PALE) + '<path d="M-40 29h80M0 29v31" stroke="' + GRAY + '" stroke-width="1.5" stroke-dasharray="2 5"/>' + code(-19, 44, .65) + code(20, 44, .65)) +
      line("M93 143L105 134", PARENT.skin, 7) + line("M188 100L175 94", DOCTOR.skin, 7) +
      holding(272, 74, -1, DOCTOR, at(221, 168, rect(-35, -36, 70, 73, 6, GREEN) + rect(-31, -29, 62, 62, 3, WHITE) + rect(-12, -41, 24, 10, 4, INK) + rect(-25, -22, 32, 5, 2.5, GRAY) + visit(-5, 10) + rect(-25, 10, 50, 4, 2, PALE) + rect(-25, 19, 30, 4, 2, PALE)))],
    ["A parent and a teacher each get a QR code and fill out a form on their own phone, and a crossed-out eye shows that the scores are hidden.",
      "Each person scans their QR code and fills out the form on their own device. The form pages don't show the scores.",
      ROOM + SCHOOL + parent(48, 74) + teacher(272, 74) +
      at(136, 48, rect(-24, -32, 48, 64, 3, WHITE) + code(0, -8, 1) + corners(0, -8, 19, 2.5) + rect(-15, 18, 30, 3, 1.5, GRAY) + rect(-15, 24, 18, 3, 1.5, GRAY)) +
      at(187, 48, rect(-21, -26, 42, 52, 3, WHITE) + code(0, -4, .85) + corners(0, -4, 16.5, 2.5) + rect(-13, 18, 26, 3, 1.5, GRAY)) + arrow("M104 48h-12", 90, 48, 180) + arrow("M216 48h12", 230, 48, 0) +
      at(160, 140, rect(-36, -24, 72, 48, 5, WHITE) + [[-14, 18], [-3, 10], [8, 15]].map(([y, n]) => bar(-29, y, 22, n, GRAY)).join("") + at(14, 0, HIDDEN, " scale(1.2)")) +
      holding(48, 74, 1, PARENT, phone(84, 160, .78, FORM)) + holding(272, 74, -1, TEACHER, phone(236, 160, .78, FORM))],
    ["A doctor points at a clinic computer that scans the QR code on a parent's phone, or gets a link from the parent in a message.",
      "Tap Scan a QR code, or paste the link from MyChart and tap Add. For a typed backup code, enter the visit code first.",
      ROOM + CLINIC + parent(48, 74) + doctor(272, 74, -1) + message(160, 42) + or(90) +
      arrow("M94 42h26", 122, 42, 0) + arrow("M198 42h24", 224, 42, 0) +
      holding(48, 74, 1, PARENT, phone(94, 156, 1.05, code(0, -2, 1.05) + corners(0, -2, 19, 2.5))) + '<path d="M150 146L116 134V174L150 160z" fill="' + RED + '" opacity=".2"/>' +
      computer(200, 153, .74, code(0, 0, 1.7) + corners(0, 0, 33, 4)) + pointing(272, 74, -1, DOCTOR, 16, 92)],
    ["A parent's form and a teacher's form go into a clinic computer, which shows the doctor one report with scores from both.",
      "Add every form for the same visit. This page scores them and shows one report.",
      CLINIC + doctor(276, 74, -1) + done(58, 1, parentHead) + done(150, -1, teacherHead) + arrow("M76 82h8", 88, 82, 0) + arrow("M76 128h8", 88, 128, 0) +
      computer(164, 104, .94, rect(-52, -34, 36, 5, 2.5, INK) + face(2, -22, .42, 1, parentHead) + face(38, -22, .42, -1, teacherHead) +
        [[-2, 20, 24], [12, 11, 8], [26, 16, 19]].map(([y, a, b]) => rect(-52, y + 1, 32, 4, 2, GRAY) + bar(-10, y, 26, a, RED) + bar(26, y, 26, b, BLUE)).join("")) + pointing(276, 74, -1, DOCTOR, 33, 83)],
    ["A doctor taps Copy on a clinic computer and the note goes into the chart, with a Clear button below.",
      "Tap Copy for Epic and paste the note into the chart. Tap Clear from this device before the next patient.",
      spot(56, "#D5E8E3") + cross(24) + doctor(52, 78, 1) +
      computer(214, 104, 1.32, at(-35, 0, rect(-22, -36, 44, 16, 4, INK) + text(0, -25, 10, "Copy", WHITE) + [-11, -2, 7].map((y, i) => rect(-22, y, i > 1 ? 28 : 44, 4, 2, GRAY)).join("") + '<rect x="-21" y="21" width="42" height="14" rx="4" fill="none" stroke="' + INK + '" stroke-width="1.5"/>' + text(0, 31.5, 10, "Clear", INK)) +
        at(33, 0, rect(-24, -37, 48, 74, 4, GREEN) + rect(-21, -21, 42, 55, 2, WHITE) + dot(-14, -31, 3, WHITE) + fill("M-19.500-23.500q0-4 5.500-4t5.500 4z", WHITE) + rect(-4, -31, 22, 4, 2, WHITE) +
          rect(-18, -17, 36, 27, 3, "#F9D5D6") + [-12, -5, 2].map((y, i) => rect(-14, y, i > 1 ? 18 : 28, 3, 1.5, INK)).join("") + rect(-18, 16, 34, 3, 1.5, PALE) + rect(-18, 24, 24, 3, 1.5, PALE))) +
      arrow("M203 97h7", 211, 97, 0) + pointing(52, 78, 1, DOCTOR, 78, 23)]
  ];

  // ---------- the dialog (same behavior as the parents' guide) ----------
  const box = $("guide"), slides = $("guide-slides");
  let now = 0;
  SLIDES.forEach(([alt, words, art]) => {
    const slide = document.createElement("div");
    slide.className = "guide-slide";
    slide.innerHTML = '<svg viewBox="0 0 320 212" role="img">' + art + "</svg><p></p>";
    slide.firstChild.setAttribute("aria-label", alt);
    slide.lastChild.textContent = words;
    slides.append(slide);
  });
  function go(i) {
    now = Math.min(SLIDES.length - 1, Math.max(0, i));
    [...slides.children].forEach((s, n) => { s.classList.toggle("on", n === now); });
    $("guide-count").textContent = (now + 1) + " of " + SLIDES.length;
    if (now === 0 && document.activeElement === $("guide-back")) $("guide-next").focus(); // a disabled button would drop the focus
    $("guide-back").disabled = now === 0;
    $("guide-next").textContent = now === SLIDES.length - 1 ? "Done" : "Next";
    slides.scrollTop = 0;
  }
  function open() {
    if (box.open) return;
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
    const zoomed = window.visualViewport && visualViewport.scale > 1.01; // then a drag moves around the picture
    from = !zoomed && e.touches.length === 1 && p.clientX > 24 && p.clientX < innerWidth - 24 ? { x: p.clientX, y: p.clientY } : null;
  }, { passive: true });
  box.addEventListener("touchcancel", () => { from = null; });
  box.addEventListener("touchend", e => {
    if (!from) return;
    const p = e.changedTouches[0], dx = p.clientX - from.x, dy = p.clientY - from.y;
    from = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(now + (dx < 0 ? 1 : -1));
  });
})();
