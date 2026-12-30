# Security policy

## Reporting a problem

Use **Report a vulnerability** on this repository's [Security tab](https://github.com/adhd-forms/adhd-forms.github.io/security). The report is private. Please don't open a public issue for a security problem.

Say which page is affected, the steps to reproduce it and what someone could do with it. Use made-up answers. Never include a real result link, QR code, backup code, visit code or anything about a patient.

## What is covered

Only the version now live at https://adhd-forms.github.io/, which is the `main` branch. There are no older supported versions.

## Known limits

These come from having no server, and are described on [`qi.html`](https://adhd-forms.github.io/qi.html):

- The clinic page has no PIN or sign-in. Anyone can open it, and it shows only the results that person adds.
- Links, QR codes and backup codes are encoded, not encrypted. Anyone who holds one can read it.
- Nothing proves who filled out a form.
- GitHub Pages can't send custom response headers, so the Content Security Policy is a `<meta>` tag and a script stands in for `frame-ancestors`, which is weaker than the header.

A way to read someone's answers without holding their link, code or device, to run script on a page, or to change a score is not a known limit. Please report it.
