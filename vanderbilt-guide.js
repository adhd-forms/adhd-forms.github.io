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
  // Flat shapes, no outlines, one set of colours. People are drawn facing right around the middle of the
  // head (0,0) and run off the bottom of the picture; face(x, y, -1) turns them to the left.
  const INK = "#232323", RED = "#E5484D", WHITE = "#FFFFFF", GRAY = "#A1A1AA", PALE = "#E4E4E7";
  const fill = (d, c) => '<path d="' + d + '" fill="' + c + '"/>';
  const line = (d, c, w) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>';
  const dot = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
  const rect = (x, y, w, h, r, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + c + '"/>';
  const at = (x, y, body, more) => '<g transform="translate(' + x + " " + y + ")" + (more || "") + '">' + body + "</g>";

  const PARENT = { skin: "#D29A73", shade: "#BC835D", top: RED, sleeve: "#C93A40", hair: "#3B2A24" };
  const TEACHER = { skin: "#8F5E40", shade: "#794C32", top: "#4F7396", sleeve: "#3F5F7E", hair: "#1F1B1A" };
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
  const doctorBody = fill(TORSO, DOCTOR.top) + fill("M-12 34L2 80 11 34q-11 6-23 0z", "#6FA79A") + line("M2 80V150M-12 34L-20 56 2 80 18 54 11 34", "#C3CCD3", 2) +
    line("M-15 38q-6 34 8 42M14 37q8 26 0 40", INK, 3) + dot(14, 80, 5, INK) + dot(14, 80, 2.2, GRAY);
  const person = (x, y, dir, body, face) => at(x, y, body + face, " scale(" + dir + " 1)");
  const parent = (x, y) => person(x, y, 1, parentBody, parentHead);
  const teacher = (x, y) => person(x, y, -1, teacherBody, teacherHead);
  const doctor = (x, y) => person(x, y, -1, doctorBody, doctorHead);

  // The arm in front, bent at the elbow, holding a phone or a tablet: fingers behind it, thumb over its edge.
  const holding = (x, y, dir, who, thing) => at(x, y, line("M-34 72Q-44 122-20 126 4 128 24 116", who.sleeve, 19) + line("M12 121L24 116", who.skin, 12) +
    rect(16, 106, 24, 19, 8, who.skin), " scale(" + dir + " 1)") + thing + at(x, y, line("M20 119L28 112", who.skin, 7), " scale(" + dir + " 1)");

  const phone = (x, y, k, screen, tilt) => at(x, y, rect(-26, -48, 52, 96, 9, INK) + rect(-22, -43, 44, 86, 5, WHITE) + rect(-7, -43, 14, 3.5, 1.7, INK) + screen,
    " rotate(" + (tilt || 0) + ") scale(" + k + ")");

  // A made-up code: three corner squares and loose dots, 30 x 30 around (0,0). It holds nothing.
  const EYE = (x, y) => '<path d="M' + x + " " + y + "h10v10h-10zM" + (x + 2) + " " + (y + 2) + "v6h6v-6zM" + (x + 3.5) + " " + (y + 3.5) + 'h3v3h-3z" fill-rule="evenodd"/>';
  const CODE = '<g fill="' + INK + '">' + EYE(-15, -15) + EYE(5, -15) + EYE(-15, 5) +
    '<path d="M-3-15h3v3h-3zM0-9h3v3h-3zM-3-6h3v3h-3zM-15-3h3v3h-3zM-9 0h3v3h-3zM-3 0h6v3h-6zM6-2h3v3h-3zM12 0h3v3h-3zM9 4h3v3h-3zM-2 6h3v3h-3zM2 11h3v4h-3zM6 8h3v3h-3zM12 9h3v6h-3zM8 13h3v2h-3z"/></g>';
  const code = (x, y, k) => at(x, y, CODE, " scale(" + k + ")");
  const corners = (x, y, r, w) => at(x, y, line("M" + -r + " " + (-r + 8) + "v-8h8M" + (r - 8) + " " + -r + "h8v8M" + r + " " + (r - 8) + "v8h-8M" + (-r + 8) + " " + r + "h-8v-8", RED, w));
  const tick = (x, y, k) => at(x, y, line("M-5 0l4 4 7-9", RED, 3), " scale(" + k + ")");
  const FORM = n => rect(-16, -34, 22, 4, 2, GRAY) + [-22, -9, 4].map((y, i) => '<rect x="-16" y="' + (y - 4) + '" width="9" height="9" rx="2" fill="none" stroke="' + INK + '" stroke-width="1.5"/>' +
    rect(-2, y - 1.5, 18, 4, 2, PALE) + (i < n ? tick(-12, y + 1, 0.8) : "")).join("");
  const SUBMIT = rect(-16, 22, 32, 12, 3, INK) + rect(-8, 26.5, 16, 3, 1.5, WHITE);
  // The parent's phone with both forms in: a small head and a check mark for each.
  const PACKET = [[-20, parentHead], [14, teacherHead]].map(([y, h], i) => rect(-19, y - 15, 38, 30, 4, "#EEF1F3") +
    at(-8, y + 1, h, " scale(" + (i ? "-.36 .36" : ".36") + ")") + tick(10, y + 1, 1.1)).join("");
  const LINK = '<g fill="none" stroke="' + INK + '" stroke-width="3.5" transform="rotate(-35)"><rect x="-17" y="-5.5" width="19" height="11" rx="5.5"/><rect x="-2" y="-5.5" width="19" height="11" rx="5.5"/></g>';

  // Slides 3 to 5: two cards between the people, one way or the other.
  const paper = (x, y) => at(x, y, rect(-24, -30, 48, 60, 3, WHITE) + CODE.replace("<g ", '<g transform="translate(0 -5)" ') + rect(-15, 16, 30, 3, 1.5, GRAY) + rect(-15, 22, 18, 3, 1.5, GRAY));
  const message = (x, y, dir) => at(x, y, fill("M-20-20h40q9 0 9 9v20q0 9-9 9h-24l-14 11v-11h-2q-9 0-9-9v-20q0-9 9-9z", WHITE), " scale(" + dir + " 1)") + at(x, y - 1, LINK);
  const arrow = (d, x, y, turn) => line(d, INK, 4) + at(x, y, fill("M8 0L-6-8v16z", INK), " rotate(" + turn + ")");
  const or = y => at(160, y, '<path d="M-34 0h68" stroke="' + GRAY + '" stroke-width="2" stroke-dasharray="2 5"/>' + rect(-17, -11, 34, 22, 11, INK) + '<text class="g-or" y="5">' + t("guideOr") + "</text>");
  const spot = (x, c) => dot(x, 112, 84, c);
  const ROOM = spot(48, "#F6DCDC"), SCHOOL = spot(272, "#D8E3EC"), CLINIC = spot(272, "#D5E8E3") + at(300, 26, rect(-13, -13, 26, 26, 6, WHITE) + line("M0-7V7M-7 0H7", RED, 5));

  const SLIDES = [
    // 1. The parent holds a phone up to the code on the handout.
    spot(70, "#F6DCDC") + parent(62, 80) +
    at(246, 106, rect(-46, -72, 92, 144, 4, WHITE) + rect(-32, -58, 64, 5, 2.5, GRAY) + rect(-32, -47, 40, 5, 2.5, PALE) + code(0, 0, 1.75) + rect(-32, 42, 64, 4, 2, PALE) + rect(-32, 52, 46, 4, 2, PALE), " rotate(5)") +
    '<path d="M172 84L213 70V139L172 128z" fill="' + RED + '" opacity=".2"/>' + corners(246, 106, 34, 4) +
    line("M30 152Q34 190 74 184 104 178 128 160", PARENT.sleeve, 21) + line("M116 168L130 158", PARENT.skin, 13) + rect(119, 138, 30, 29, 10, PARENT.skin) +
    phone(158, 106, 1.12, code(0, -2, 1.05) + corners(0, -2, 19, 2.5), 0) + line("M127 157L139 145", PARENT.skin, 8),
    // 2. The parent taps through the form on a phone.
    spot(70, "#F6DCDC") + parent(66, 80) + phone(228, 106, 2, FORM(2) + SUBMIT, 0) +
    dot(204, 114, 17, "#F9D5D6") + dot(204, 114, 10, "#F1A3A6") +
    line("M32 152Q40 196 92 184 130 174 164 146", PARENT.sleeve, 21) + line("M154 154L172 140", PARENT.skin, 13) + at(175, 138, rect(-12, -9, 24, 18, 8, PARENT.skin), " rotate(-38)") + line("M178 134L202 116", PARENT.skin, 8),
    // 3. The teacher gets the printed code or a link, and fills out the form.
    ROOM + SCHOOL + parent(48, 74) + teacher(272, 74) + paper(160, 46) + message(160, 146, 1) + or(96) +
    arrow("M94 46h28", 124, 46, 0) + arrow("M198 46h24", 224, 46, 0) + arrow("M108 146h10", 119, 146, 0) + arrow("M198 146h6", 205, 146, 0) +
    holding(48, 74, 1, PARENT, phone(84, 160, 0.78, at(0, -4, LINK, " scale(.8)"), 0)) + holding(272, 74, -1, TEACHER, phone(236, 160, 0.78, FORM(2) + SUBMIT, 0)),
    // 4. The teacher's results come back as a link or a printed code; both forms are then on the parent's phone.
    ROOM + SCHOOL + parent(48, 74) + teacher(272, 74) + message(160, 42, -1) + paper(160, 150) + or(96) +
    arrow("M226 42h-24", 200, 42, 180) + arrow("M124 42h-24", 98, 42, 180) + arrow("M210 150h-10", 198, 150, 180) + arrow("M130 150h-6", 122, 150, 180) +
    holding(48, 74, 1, PARENT, phone(86, 156, 0.95, PACKET, 0)) + holding(272, 74, -1, TEACHER, phone(236, 160, 0.78, tick(0, -2, 2.4), 0)),
    // 5. The doctor gets the code on the phone at the visit, or a link in a message.
    ROOM + CLINIC + parent(48, 74) + doctor(272, 74) + message(160, 42, 1) + or(92) +
    arrow("M94 42h26", 122, 42, 0) + arrow("M198 42h24", 224, 42, 0) + arrow("M146 150h42", 192, 150, 0) +
    holding(48, 74, 1, PARENT, phone(94, 156, 1.05, code(0, -2, 1.15), 0)) +
    holding(272, 74, -1, DOCTOR, at(232, 164, rect(-24, -30, 48, 60, 5, INK) + rect(-20, -26, 40, 52, 2, WHITE) + tick(-9, -12, 0.9) + rect(0, -14, 14, 4, 2, GRAY) + tick(-9, 3, 0.9) + rect(0, 1, 14, 4, 2, GRAY)))
  ];

  // ---------- the dialog ----------
  const box = $("guide"), slides = $("guide-slides");
  let now = 0;
  SLIDES.forEach((art, i) => {
    const slide = document.createElement("div");
    slide.className = "guide-slide";
    slide.innerHTML = '<svg viewBox="0 0 320 212" role="img">' + art + "</svg><p></p>";
    slide.firstChild.setAttribute("aria-label", t("guideAlt" + (i + 1)));
    slide.lastChild.textContent = t("guideText" + (i + 1));
    slides.append(slide);
  });
  function go(i) {
    now = Math.min(SLIDES.length - 1, Math.max(0, i));
    [...slides.children].forEach((s, n) => { s.classList.toggle("on", n === now); });
    $("guide-count").textContent = t("guideCount", { n: now + 1, total: SLIDES.length });
    if (now === 0 && document.activeElement === $("guide-back")) $("guide-next").focus(); // a disabled button would drop the focus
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

  function openFirstTime() {
    let seen = false;
    try { seen = localStorage.getItem(SEEN) === "1"; } catch (e) { /* storage off */ }
    if (!seen) open();
  }
  window.PedsVanderbiltGuide = { openFirstTime: openFirstTime };
})();
