# How the app works

Plain HTML, CSS and JavaScript, with no libraries. It runs from a folder, from any web host, and offline.

## From text to app

`content/*.txt` → `node tools/build.js` → `js/data/*.js`, `notes.html`, `docs/CURRICULUM.md`, `sitemap.xml`, `sw.js`

The build checks that every question has a fact, three different options and an explanation, that none is repeated, that every fact is taught in a lesson, and that each of the 80 papers has 25 questions: 13 rules, 6 signs and 6 junctions. The offline cache is named after the contents of the files, so people get a new version after any change.

## Who goes first

`js/junction.js` describes a scene as cars with an arm (north, east, south, west) and a direction. `yields(a, b)` says why one car waits for another. `order()` gives the order only when there is exactly one, and refuses scenes where the paths and the priority rule do not agree. The junction lab uses the same code, so it never runs out of scenes.

## Personal practice

- Each question sits in a box from 0 to 5. A right answer moves it up, and it returns after 1, 3, 7, 16, then 35 days. A wrong answer sends it back to box 0. Only the first try in a session counts.
- Skill in a topic is the share right in your last 30 answers, pulled towards guessing while there are few.
- The quick check asks one question from each of the 15 topics. Lessons in the topics you missed then come first.
- Three missions a day are chosen from the date, so they stay the same all day. Each pays 15 points once.
- **Are you ready?** combines those skills in the proportions of a mock paper, and gives the binomial chance of 22 or more out of 25. It appears after 60 answers. It is an estimate.

## Progress

Everything is under one key in the browser's `localStorage`. Nothing is sent anywhere. The save code on the **Me** screen moves it to another phone.
