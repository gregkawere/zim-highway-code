# Zim Highway Code

Free, open source practice for the **Zimbabwe provisional driver's licence test**, based on the Zimbabwe Highway Code. Gomo the goat takes you up the mountain, from your first road sign to 22 out of 25.

**Open the app: https://gregkawere.github.io/zim-highway-code/**

![Gomo the goat with road signs](docs/images/social-preview.png)

| Learn | Gomo says why | Drive lab | Junction lab |
| --- | --- | --- | --- |
| ![The road of lessons](docs/images/learn.png) | ![A rule and the reason for it](docs/images/lesson.png) | ![The driving simulator](docs/images/drive.png) | ![Tap the cars in order](docs/images/junction-lab.png) |

## What is in it

- **90 short lessons in 15 units.** Each unit starts from first principles, then teaches a few rules at a time. Gomo gives the reason behind every one of the 348 rules, and a question follows each.
- **2,000 questions, each with an explanation and its page in the Highway Code.** 1,040 on rules, 480 on signs, signals and markings, and 480 on which car goes first.
- **80 mock exams of 25 questions.** You need 22 to pass. No question is used in two papers. A mixed paper makes a new exam each time.
- **12 labs:** a driving simulator, junctions, stopping distance, following gap, robots, road lines, overtaking, sign shapes, arm signals, night driving, parking and breakdown triangles.
- **Made for you.** Questions you miss come back sooner. Smart practice picks your weak topics, and the app estimates your chance of passing.
- **A quick check** of 15 questions that puts the topics you missed first.
- **Points, streaks, stars, levels, badges, three missions a day, and a one-minute race against Gomo.**
- **A road sign book** with 102 signs, signals and markings, and [the whole Code in simple notes](https://gregkawere.github.io/zim-highway-code/notes.html).
- **Works offline and installs on a phone.** No account, no adverts, no tracking. Progress stays on your phone.

## How it follows the Highway Code

The rules in the lessons and the 2,000 questions come from *The Highway Code, Upgraded Version* (Traffic Safety Council of Zimbabwe). [content/facts.txt](content/facts.txt) lists 348 rules in our own words, each with its page. A question that has no fact behind it cannot be built. The reasons that Gomo gives are our own explanations, kept in [content/why.txt](content/why.txt) and labelled in the app.

Past papers also ask things that the Highway Code does not say, such as the general speed limits and the age for a bus licence. Those 36 questions are kept apart under **Past-paper extras**, are labelled in the app, and never appear in the mock exams.

[docs/CHECKING.md](docs/CHECKING.md) says how the questions were checked, and lists places where the Code and past papers disagree.

**This is an independent study tool. It is not made or approved by VID, the Traffic Safety Council of Zimbabwe or the Ministry of Transport.** Study the official Highway Code too, and ask your VID depot about the current test, fees and requirements.

## Run it on your computer

There is nothing to install or build. Press **Code > Download ZIP**, unzip it and open `index.html`. To try the offline and install features, serve the folder:

```bash
git clone https://github.com/gregkawere/zim-highway-code.git
cd zim-highway-code
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Change something

The questions and lessons are plain text files, so you can fix one without knowing how to program. [CONTRIBUTING.md](CONTRIBUTING.md) shows how.

| Folder | What is there |
| --- | --- |
| `content/` | Facts, questions, pictures and lessons, as text. **Start here.** |
| `tools/build.js` | Checks `content/` and makes `js/data/`, `notes.html`, `sw.js` and the curriculum page |
| `js/` | The app: plain JavaScript, no libraries |
| `js/signs.js` | Every sign, drawn as SVG |
| `js/junction.js` | The rules engine that works out who goes first |
| `js/labs/` | The 12 labs |
| `tests/` | Checks that answer the junction questions a second way, and that play the whole app |
| `docs/` | [Curriculum](docs/CURRICULUM.md), [how the questions were checked](docs/CHECKING.md), [how the app works](docs/HOW-IT-WORKS.md) |

## Licence

The code, questions and drawings are under the [MIT licence](LICENSE). The font is [Overpass](fonts/LICENSE), under the SIL Open Font License. The Highway Code itself belongs to its publisher and is not copied here.

Made for [Bikita Institute of Technology](https://bit.ac.zw). *Gomo* means mountain in Shona.
