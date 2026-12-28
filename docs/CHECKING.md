# How the questions were checked

| Questions | How they were made | How they were checked |
| --- | --- | --- |
| 1,040 rules | Written by AI agents, one at a time, from the facts in `content/facts.txt` | Separate AI agents answered every question without seeing the key. They agreed with it on 1,041 of 1,044. In the other three the key was right. Four weak questions were left out. |
| 480 signs, signals and markings | 210 written by an AI agent, 34 written for sign-and-plate pairs, and 236 made from `content/pictures.txt` | A separate AI agent answered all 480 without the key and agreed on all of them. It flagged five for wording, and three of those were changed. |
| 480 junctions | Worked out by the rules engine in `js/junction.js`, which leaves out any scene without one clear answer | `tests/check-junctions.js` answers all 480 with separate code that tries every possible order. No differences. |

The 348 facts were read from a scan of the Highway Code page by page. The 348 reasons in `content/why.txt` were written by an AI from general road safety knowledge and basic physics. They are not from the Code, and nobody else has reviewed them yet. **No driving instructor or VID examiner has checked the questions yet.** If you are one, your corrections are very welcome.

## Where the sources are unclear or disagree

- **How close to a corner may you park?** Past papers give 7 metres in some places and 7.5 metres in others. The Code gives no distance. The app does not ask.
- **Overtaking at a junction.** Page 13 lists exceptions. Page 29 says "you MUST NOT overtake at a junction". The app teaches the rule, and mentions the exceptions.
- **Minimum speed sign (R101), page 52.** The wording "maintain or 'not exceed' the minimum speed" contradicts itself. The app teaches it as a minimum speed.
- **Bus and midi bus, pages 42 and 43.** The two definitions overlap, so no question depends on the difference.
- **Amber.** Page 29 says stop on amber. Page 53 adds "unless you are too close to the intersection". The app teaches the fuller rule.
- **Speeds between those in the Code's table.** The table gives 40, 60 and 120 km/h only. The stopping lab works out the rest from half a second of reaction and braking at 5 metres per second squared, which matches the table to within half a metre at 40 and 60 km/h and about two metres at 120 km/h. The lab labels them as worked out.
- **The test itself.** 25 questions and a pass mark of 22 come from practice sites and apps, not from a VID document. We found no official time limit in print, so the learner chooses one.
- **Changes in the law.** The Code we used is the upgraded edition. If the law has changed since, the law wins. Please open an issue.
