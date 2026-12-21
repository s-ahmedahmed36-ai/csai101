# CSAI 101 — course site

موقع بيجمع محاضرات CSAI 101 كلها في مكان واحد: الشرح شريحة شريحة بالمصري، الكود جاهز
للنسخ، وكل محاضرة ليها PDF تنزّله.

Static site, no build step, no server. GitHub Pages serves it as-is.

## إزاي تضيف محاضرة جديدة

Adding lecture 2 is a content job, not a code job. Two steps:

1. **Drop the content file.** Put `content/lectures/02.json` next to `01.json`.
   Its shape is exactly `content/lectures/01.json`:

   ```json
   {
     "id": "02",
     "n": 2,
     "title_ar": "عنوان المحاضرة",
     "title_en": "Lecture Title",
     "subtitle_ar": "سطر بيقول المحاضرة بتغطي إيه",
     "pdf": "assets/pdf/CSAI101-L02-....pdf",
     "stats": { "slides": 0, "parts": 0, "terms": 0, "minutes": 45 },
     "outcomes": ["بعد المحاضرة دي هتعرف ..."],
     "parts": [
       {
         "id": "p1",
         "title_ar": "اسم الجزء",
         "title_en": "Part name",
         "range": "1–5",
         "slides": [
           {
             "n": 1,
             "title_ar": "عنوان الشريحة",
             "title_en": "Slide title",
             "blocks": [
               { "type": "text", "text": "سطر بيقول الشريحة بتقول إيه." },
               { "type": "term", "t": "variable", "d": "متغير: مساحة ليها اسم بتخزن قيمة." },
               { "type": "code", "lines": ["x = 4", "print(x)"] },
               { "type": "note", "text": "خد بالك ..." }
             ]
           }
         ]
       }
     ]
   }
   ```

   Block types: `text` (paragraph), `term` (English term + Egyptian-Arabic explanation),
   `code` (lines, copied with the copy button), `note` (the "خد بالك" callout).

2. **Add one entry** to `content/course.json` under `lectures`, with `status: "published"`
   and `file` pointing at the new JSON. Real title goes in `title_ar` / `title_en`.

A lecture can also exist with only its slide deck, before its explanation is written:

```json
{ "id": "02", "n": 2, "title_ar": "الانتقاء والتكرار", "title_en": "Selection and Looping",
  "status": "deck", "deck": "assets/pdf/lectures/L02.pdf" }
```

`status` decides what the page shows: `published` (full explanation), `deck` (slide PDF to
download, explanation still coming), `soon` (nothing yet). `kind: "intro"` marks the course
introduction, which sits before lecture 1 and is not numbered.

That's it. No page is rebuilt and no HTML is touched: `lecture.html` reads `?id=NN`,
loads `content/course.json`, then the lecture's own JSON. A lecture whose `status` is not
`"published"` shows the honest "لسه مش منزّلة" state, so the 11 pending entries are real
pages, not broken links.

The PDF goes in `assets/pdf/`; nothing else needs to change.

## Structure

```
index.html                 hub: hero, stats, the 12 lecture cards
lecture.html               one lecture, rendered from content/lectures/NN.json
assets/css/style.css       all styling (RTL, Arabic type scale, phone layout)
assets/js/course.js        hub renderer
assets/js/lecture.js       lecture renderer
assets/pdf/                the downloadable PDFs
content/course.json        course meta + the 12 lecture entries
content/lectures/NN.json   one file per lecture
```

## Local preview

Any static server works, because the pages fetch JSON:

```
python3 -m http.server 8000
```

then open `http://localhost:8000/`. Opening `index.html` straight from the filesystem will
not work (browsers block `fetch` on `file://`).

## Notes

- Arabic-first, `dir="rtl"`, IBM Plex Sans Arabic for text and JetBrains Mono for code.
- Content source: the lecture slides by Dr. Ahmed Hamdy Abdel Gawad, CSAI 101, Fall 2026.
  The site explains the slides; it does not replace them.
