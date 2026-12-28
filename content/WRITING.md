# How questions are written

One question per line, eight fields split by `|`, no blank lines, no header:

    factId|kind|question|correct answer|wrong answer 1|wrong answer 2|explanation|difficulty

- `kind`: `a` plain recall, `b` a real-life situation, `c` a trap or comparison (for example "Which statement is correct?" or "Which of these is NOT allowed?").
- `difficulty`: 1 easy, 2 medium, 3 hard.
- Three options, like the real test. The app shuffles them, so never write "both of the above", "all of these", "A and B", "the first answer".
- Never use the `|` character inside a field.

Rules

1. Everything must come from the fact in `content/facts.txt`. No outside knowledge, no extra numbers, no other country's rules.
2. Exactly one answer may be right. A wrong answer must be clearly wrong according to the facts, including the OTHER facts in the file. Not "less good": wrong.
3. Wrong answers must be tempting: common mistakes, near numbers, the rule for a different case. Not silly, and not much shorter or longer than the correct one. The correct answer must not always be the longest.
4. The explanation says WHY in one or two short sentences (under 30 words): the reason from first principles (space, time, sight, who is protected), not just the answer again. Do not invent statistics.
5. Simple English for a second-language reader. Question under 30 words, options under 14 words. Zimbabwean words: robot (traffic light), kombi, tar road, hooter. Zimbabwean places and names in some situations.
6. Kind `b` puts "you" in a scene: place, time, what you see. Vary the scenes and the openings.
7. The question must make sense alone, without a picture and without "according to fact".
8. Three questions on the same fact must test different things or use truly different situations, not the same sentence reworded.
9. Never ask for a page number or a section number.
