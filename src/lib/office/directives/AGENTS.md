# Chief of Staff directives (folder rules)

- **Sound players**: her voice and the bell each use one lasting player in `cues.ts`, unlocked by `primeSound` on the first press, because strict browsers refuse sound started later on a fresh player. Every surface that hands her a message from its own control calls `primeSound` in that press.
- **One line at a time**: a message typed while she is busy is queued and sent by itself, and she finishes one answer before speaking the next (`whenQuiet`), so replies are never cut off or dropped.
