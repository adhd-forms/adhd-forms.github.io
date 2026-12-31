# ADHD Rating Forms

https://adhd-forms.github.io/

Digital versions of three rating forms used in pediatric clinics: the NICHQ Vanderbilt ADHD forms, SCARED (anxiety) and OS-CBS (challenging behavior). Parents, children and teachers fill them out in a browser. The clinic page scores them and writes a note to copy into the chart.

The site is static HTML, CSS and JavaScript on GitHub Pages. It has no build step, application server, database, user accounts or analytics.

## For reviewers

| Question | Where to look |
|---|---|
| Purpose, data flow and storage, browser controls, known limits (written for the Vanderbilt forms) | [`qi.html`](https://adhd-forms.github.io/qi.html) |
| How to report a security problem | [`SECURITY.md`](SECURITY.md) |
| Third-party code, fonts and form credits | [`credits.html`](https://adhd-forms.github.io/credits.html) and `vendor/` |
| Automatic code scanning | `.github/workflows/codeql.yml` |

SCARED and OS-CBS use the same design as the Vanderbilt forms:

- **Where answers go:** answers are saved only in the browser's `localStorage`, and they stay there after the result is sent or shown. Results travel in a link after `#`, a QR code or a typed code. Browsers don't send the part after `#` to the web server.
- **How long they stay:** saved answers are cleared the next time that form's page opens 29 days or more after the last change, or when the person presses "Clear from this device", which clears that form only.
- **What identifies a child:** the forms don't ask for a name or date of birth. Each result carries a random visit code, or a short tag made from it, and the clinic writes that code in the chart. OS-CBS results also carry the completion date. Vanderbilt forms have an optional comment box, which could hold anything a person types.
- **What isn't protected:** links and codes are encoded, not encrypted. The clinic page has no PIN or sign-in, so anyone can open it, and nothing proves who filled out a form.

## Pages

- `index.html`: the Vanderbilt form page for parents and teachers. `vanderbilt-guide.js` is its "How it works" guide, which opens once by itself, then from its button, and saves only a "seen" flag on the device.
- `scared.html` and `oscbs.html`: the SCARED and OS-CBS form pages.
- `clinic.html`: the clinic page, open to anyone with the address. It prints handouts, takes in results and shows scores. `clinic-guide.js` is its "How it works" guide, which opens only from its button and saves nothing. An optional PIN is turned off (`CLINIC_PIN_ON` in `shared.js`).
- `qi.html`: the QI project's first-cycle plan and a technical description of the site.
- `sw.js`: the service worker that keeps an offline copy of the site's own files.

## Backup codes

This section covers the Vanderbilt forms. SCARED and OS-CBS codes are described below.

The completed form will show a typed **backup code**, for when a link or QR code can't be used (for example on a clinic computer without a camera).

- Letters and numbers only (Crockford base 32: no I, L, O or U; capitals or small letters both work), in blocks of 4 with dashes.
- Length: 29 characters for a parent first-visit form, 24 for a teacher first-visit form and 22 for a follow-up form. These codes don't include the comment.
- The code doesn't contain the visit code, only a short tag made from it. On the clinic page, enter the **visit code** first (from the chart or the handout), then the backup codes. If it is a code from another visit, it will be flagged.
- The last two characters are checks: if there is a wrong character, two swapped neighbor characters, or any two wrong characters, it will be caught. Also, a random mistyped code should get through only about 1 time in 1,000. URL links and QR codes carry a stronger check and the full visit code.
- Every question must be answered before a form can be finished. 

## SCARED anxiety forms

The Screen for Child Anxiety Related Disorders (SCARED), parent and child versions, on the same site.

- `scared.html`: the form page for a parent or a child, opened from the printed handout's QR codes (one page per family, a new visit code, one code for each form). Every question is required; once a form is submitted its answers can't be reopened, only its QR code, link and backup code remain. The form page never shows scores.
- `clinic.html`: reads SCARED links, QR codes and backup codes too, and shows the parent and child results side by side: total and five subscales, no combined score, and a note to copy into Epic.
- Links: `scared.html#a…` opens a form, `scared.html#s…` carries a finished one. Backup codes are 18 characters (`XXXX-XXXX-XXXX-XXXX-XX`), with the visit code entered once at the clinic.
- Files: `scared-forms.js` (questions), `scared-score.js` (scoring), `scared-codes.js` (links and backup codes), `scared-page.js`, `scared-report.js`, `scared-note-template.js` (the note's wording) and `scared-clinic.js`.

## OS-CBS challenging behavior form

The Open Source – Challenging Behavior Scale (OS-CBS), version 220309: 18 items, answered by a parent/caregiver or a teacher about a child or teen aged 2 to 17. A freely available, open-source measure (Frazier et al., J Autism Dev Disord 2023).

- `oscbs.html`: the form page, opened from the printed handout's QR codes (one page per family, a new visit code, a parent/caregiver code and a teacher code). Every question is required; the device's date at Submit goes into the result as the completion date. The form page never shows scores.
- `clinic.html`: reads OS-CBS links, QR codes and backup codes too, and shows the parent/caregiver and teacher results side by side: the total and five subscale sums with their ranges and item means (0-4, as in the official scoring workbook), and the high-risk items at or above their flag level. There are no cutoffs or interpretive labels.
- Links: `oscbs.html#o…` opens a form, `oscbs.html#b…` carries a finished one. Backup codes are 16 characters (`XXXX-XXXX-XXXX-XXXX`), with the visit code entered once at the clinic.
- Files: `oscbs-forms.js` (questions), `oscbs-score.js` (scoring and the safety-flag settings), `oscbs-codes.js` (links and backup codes), `oscbs-page.js`, `oscbs-report.js`, `oscbs-note-template.js` (the note's wording) and `oscbs-clinic.js`.

Third-party code, saved unchanged in `vendor/`: qrcode-generator 2.0.4 (MIT) and jsQR 1.4.0 (Apache License 2.0). See `credits.html`.
