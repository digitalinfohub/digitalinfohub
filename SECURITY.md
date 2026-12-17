# Security Policy

Digital Infohub is an independent, free static website at **https://digitalinfohub.net/** with source at **https://github.com/digitalinfohub/digitalinfohub**. I take security and privacy reports seriously and will fix confirmed issues as quickly as I can.

## Supported version

| Version | Supported |
| --- | --- |
| `main` branch (deployed to digitalinfohub.net) | Yes |
| Older commits, forks and copies of the site | No |

## How to report a vulnerability

**Please do not open a public GitHub issue for a security problem.**

Email **[services@digitalinfohub.net](mailto:services@digitalinfohub.net)** with the subject **`Security report — Digital Infohub`** and include:

- the affected URL, page or file (and repository path if you have it);
- a clear description of the issue and its possible impact;
- steps to reproduce, with a proof of concept or screenshot if safe;
- the browser, operating system and viewport you used;
- whether you would like to be credited and how (name or handle).

If you are unsure whether something is in scope, send the report anyway. I aim to acknowledge reports within a few days, but this is a one-person project maintained on a best-effort basis. There is no bug bounty programme at this time.

Please give me a reasonable time to investigate and release a fix before sharing details publicly.

## Scope

**In scope**

- `digitalinfohub.net` pages, HTML, CSS and JavaScript served from this repository.
- Browser tools under `/software/` and the legacy root tools, including input handling, sanitisation, local storage and file handling.
- The community front end (`/community/post`, `/community/chat`) and its API worker code in `community-api/`.
- Service worker (`sw.js`), caching behaviour, PWA manifest and third-party script inclusion (for example AdSense).
- Exposed secrets, tokens or credentials in the repository.

**Out of scope**

- Third-party services and their accounts (for example Google AdSense, market-data providers, hosting infrastructure or GitHub). Report those to the provider; if the issue affects this site, a short note is still welcome.
- Attacks that need a compromised device, browser extension or account.
- Social engineering, phishing against the maintainer or visitors, spam and physical attacks.
- Denial-of-service, stress testing, automated vulnerability scanners or anything that degrades the live site or accesses other people's data without consent.
- Findings that only apply to outdated browsers with no realistic user impact.

## Safe testing rules

- Use your own test posts or test data. Do not access, modify or delete another person's content or account.
- Do not run high-volume scans, fuzzing or load tests against the live site.
- Stop as soon as you confirm a vulnerability and do not expand the test further.
- Never publish live exploit details before a fix is available.

## What is not a vulnerability

- The source is intentionally public static HTML/CSS/JS; client-side code is visible by design.
- File tools that state "runs in your browser" are designed to work locally; missing server-side validation for local-only inputs is not a server risk.
- The community feed and chat are public and anonymous by design; posts are meant to be visible to everyone.
- Outdated dependency or platform reports without a practical attack path on this site.

## Privacy and data handling

- File tools process files in the browser and do not upload them, as stated on each tool page.
- Notes, tasks, expenses, preferences and similar tools store data in browser `localStorage` on your device.
- Community posts, chat messages and reactions are stored by the community API and are public. Do not post personal or sensitive information.
- The site uses advertising and third-party market/news feeds; see the [privacy policy](https://digitalinfohub.net/privacy-policy) for how cookies and ads are handled.
- Never include real user data, passwords, tokens or private messages in a report.

Thank you for helping keep Digital Infohub and its visitors safer.
