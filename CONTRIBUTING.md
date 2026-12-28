# How to help

## Report a mistake

Open an [issue](https://github.com/gregkawere/zim-highway-code/issues/new/choose) with the question, what you think is right, and the page of the Highway Code. That is a real help, even if you never touch the files.

## Fix or add a question

1. Open the file for the topic in `content/questions/`. Each line is one question:

   `factId|kind|question|correct answer|wrong answer|wrong answer|explanation|difficulty`

2. Follow the rules in [content/WRITING.md](content/WRITING.md). The first answer is always the correct one. The app shuffles them.
3. The fact must be in `content/facts.txt`, with its page in the Highway Code. If it is not in the Code, it does not go in the 2,000.
4. Run `node tools/build.js` ([Node](https://nodejs.org) 18 or later, with nothing else to install). It stops and tells you if something is wrong.
5. Commit the text file **and** the files that the build changed.

The bank is exactly 2,000 questions, so that 80 papers of 25 use each one once. To add one, replace a weaker one: put its `file#line` in `content/dropped.txt`. Add new lines at the end of a file, because the line number is the question's name.

## Other text files

- `content/why.txt`: the reason behind each fact, in our own words
- `content/lessons.txt`: units and lessons, and what each teaches
- `content/pictures.txt`: what each sign means and shows
- `content/questions/extra.txt`: past-paper questions that are not in the Code

## Check your work

```bash
node tools/build.js
node tests/check-junctions.js
npm install --no-save playwright && npx playwright install chromium
node tests/play-all.js
```

The last one plays every lesson, unit test and lab, and three exams, at phone and desktop sizes. It takes about five minutes.

## Style

Plain JavaScript and CSS, no libraries, no build step for the app. Write for a second-language reader: short sentences and everyday words. Keep the app usable at 320 pixels wide, by keyboard, and with no internet.
