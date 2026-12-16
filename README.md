# IB Survival Hub

A clean, focused workspace for IB students. Live at **[ibsurvivalhub.com](https://ibsurvivalhub.com)**.

Most IB study sites are either link dumps or paywalls. This one is a set of small tools that
each do one thing, with no account, no tracking and no upsell. Light and dark mode, works on
phones, and everything you type stays in your own browser.

## What's in it

| Tool | What it does |
| --- | --- |
| **Exam countdown** | Set your first exam date on the home page. The planner uses it to fill in the days and label each day with a real date. |
| **Planner** | Takes your hours per day, days until the exam and your subjects, and builds a day-by-day revision schedule you can print or save as PDF. |
| **Points calculator** | Six subject grades plus TOK and the Extended Essay give your total out of 45, checked against every diploma passing condition. |
| **Grade Boundaries** | Type a percentage and see the SL and HL grade it gets, and how far you are from the next one (May 2025, Zone A). |
| **Study Quiz** | A few questions about how you currently study, and it recommends a method and a weekly routine. |
| **Error Log** | Record every lost mark, why it happened and the rule that fixes it. Filter by subject, export as text. |
| **Subjects** | Paper structure for each subject, plus exam strategy and the marking traps that cost the most points. |
| **Resources** | A curated list of legitimate study sites. No piracy, no reposted paid content. |

## How the planner works

Two ideas do the work.

**The content/practice mix shifts over time.** Revising two months out should not look like
revising the night before. Day 1 is roughly 60% learning content, 30% practice, 10% review.
The last day is roughly 10% content, 65% practice, 25% review. Every day in between is
linearly interpolated between those two, so the plan slides from *Build* to *Drill* to
*Sharpen* on its own.

**Weaker subjects come up more often, without clumping.** Each subject gets a weight from
1 (fine) to 5 (struggling). Instead of sorting by weight, the rotation uses a smooth
weighted round robin: every day each subject earns its weight in credit, the subject with
the most credit takes the day and pays the total weight back. A subject weighted 3 gets
roughly three times the days of one weighted 1, but those days stay spread across the
calendar instead of landing in a block. That matters, because a five-day run on one subject
is the opposite of spaced repetition.

Inputs are saved to `localStorage`, so the plan is still there when you come back.

## How the points calculator works

Subject grades add up to a maximum of 42. TOK and the Extended Essay combine through the
IB's core matrix into 0 to 3 more points, and an E in either one is a failing condition.
The result is then checked against each condition in the IB's published
[DP passing criteria](https://ibo.org/about-the-ib/what-it-means-to-be-an-ib-student/recognizing-student-achievement/about-assessment/dp-passing-criteria/):
24 points, no grade 1, at most two 2s, at most three grades of 3 or below, 12 HL points
(best three if you take four HL) and 9 SL points (5 if you take only two SL), plus CAS.

## Built with

Vanilla HTML, CSS and JavaScript. No framework, no build step, no dependencies.

That was a deliberate choice. The site is a handful of static pages with a few hundred
lines of logic, and a framework would have meant a build pipeline and a `node_modules`
folder to maintain for no gain. It loads instantly, it will still run in five years, and
anyone who wants to contribute can open a file and read it. Subject content lives in
`subjects.json` rather than being hard-coded into pages, so adding a subject is a data
change, not a code change.

## Running it locally

Clone it and serve the folder. Any static server works:

```bash
git clone https://github.com/Hassannajmi83/ib-study-planner.git
cd ib-study-planner
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

Opening `index.html` straight from the filesystem mostly works, but pages that read
`subjects.json` need a server, because browsers block `fetch` on `file://` URLs.

## Project layout

```
index.html        Home and exam countdown
planner.html      Revision plan generator      -> planner.js
points.html       IB points calculator         -> points.js
boundaries.html   Mark to grade converter      -> boundaries.js (boundary data)
quiz.html         Study style quiz             -> quiz.js
errorlog.html     Error log
subjects.html     Subject guides               -> subjects.json
resources.html    Curated links
converter.html    Redirects to boundaries.html (old link)
app.js            Shared: nav, mobile menu, light/dark theme, exam date
style.css         All styling, built on colour tokens for both themes
```

## Contributing

Grade boundaries and subject details go out of date every session. If you spot something
wrong, open an issue or send a pull request. Corrections to `subjects.json` and the
boundary data in `boundaries.js` are especially welcome.

## Background

Built in 2026 as a CAS project in my final year of the IB Diploma Programme, because I
wanted the thing I kept looking for and could not find.

## Licence

MIT. See [LICENSE](LICENSE).

---

*Developed independently from, and not endorsed by, the International Baccalaureate
Organization. International Baccalaureate, Baccalauréat International, Bachillerato
Internacional and IB are registered trademarks owned by the International Baccalaureate
Organization.*
