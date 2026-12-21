# CSAI 101 — study site

**Live: https://s-ahmedahmed36-ai.github.io/csai101/**

A bilingual study site for CSAI 101, Introduction to Computer Science and Programming.

Eleven lectures, each explained slide by slide in Arabic and in English, with a lab sheet of exercises inside every lecture and a question bank to practise from. Arabic and English sit side by side on every page: there is no language switch, and no page has to be read twice.

- 11 lectures, explained in both languages on the same page
- a lab sheet in every lecture: fix-the-code and write-the-program exercises
- 5,539 practice questions, each with the explanation and the line from the lecture it came from
- the original lecture slides as PDF, for offline study
- no build step, no server: static files served by GitHub Pages

## Structure

```
index.html            the hub: every lecture, its status and its PDF
lecture.html          the reader, one lecture at a time
practice.html         the question bank
lab.html              the lab sheets
content/lectures/     Arabic lecture content, one JSON per lecture
content/en/           the English mirror of the same files
content/labs/         lab sheets
content/questions/    question banks
assets/               CSS, JS, images, PDFs
```

Adding a lecture is a content job, not a code job: drop the next numbered JSON into `content/lectures/` and its English mirror into `content/en/lectures/`, then add one entry to `content/course.json`.

## Credits

The course content — slides, lecture titles, exercise statements — belongs to the course. The explanations, the lab sheets and the questions are my own work.
