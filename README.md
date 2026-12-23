# One Sentence: The Text Message You Wish You Had Sent

[![make.fun bounty](https://make.fun/badge/u-nenkmaulana98-ops-one-sentence-the-text-message-you-3bfe30ad.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-one-sentence-the-text-message-you-3bfe30ad?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-one-sentence-the-text-message-you-3bfe30ad)
[![rank](https://make.fun/badge/u-nenkmaulana98-ops-one-sentence-the-text-message-you-3bfe30ad/rma-wav/unsent-text-20261223/rank.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-one-sentence-the-text-message-you-3bfe30ad?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-one-sentence-the-text-message-you-3bfe30ad)
[![reward](https://make.fun/badge/u-nenkmaulana98-ops-one-sentence-the-text-message-you-3bfe30ad/rma-wav/unsent-text-20261223/reward.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-one-sentence-the-text-message-you-3bfe30ad?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-one-sentence-the-text-message-you-3bfe30ad)

An entry for the make.fun bounty "One Sentence: The Text Message You Wish You Had Sent": exactly one sentence, at most 240 characters, the unsent text itself with no explanation around it.

The entry, in `entry.txt`:

> the bakery under your old apartment finally reopened and you were the first person i wanted to tell

## Method

`main.ts` drafts 30 candidate texts across five families — apology, gratitude, confession, goodbye, and ordinary-moment — each written the way a person actually types a message they then delete: lowercase, one breath, one concrete detail carrying the feeling.

Every candidate is scored against the judging criteria from observable features of the draft:

- **Real-text voice** — lowercase opening, contractions, first and second person present, no full stop on an unsent draft.
- **One concrete moment** — a place, object, or pinned-down time the reader can picture; the first detail carries the sentence and extras dilute it.
- **Feeling recognised at once** — emotion shown through behaviour (wanting to tell someone first, turning around too fast) scores above emotion named outright, and a small turning point in the world (something reopened, emptied, got deleted) is what makes a person reach for their phone.
- **Restraint** — melodrama and clichés ("i miss you", "forever", "shattered") are penalised.
- **Length** — peaks near 105 characters, inside the 90–150 window where a text holds a moment without becoming a letter.

The top 16 then play a seeded single-elimination tournament, each head-to-head decided criterion by criterion with the composite score breaking ties. The finalists get mechanical compression passes (dropping filler such as "finally" or "still"); a compression is kept only if it outscores its original without losing its concrete detail — for the winner, removing "finally" scored lower, because that one word is what says time has passed. The surviving sentence is validated mechanically (one sentence, no internal terminal punctuation, no abbreviations, ≤240 characters) and written to `entry.txt`.

## Run

Requires Node.js ≥ 22. No dependencies.

```sh
MAKEFUN_OUTPUT_DIR=/tmp/unsent-out node main.ts
```

This prints the ranked candidates, the full tournament bracket, the compression attempts, and the final sentence, and writes the entry to `$MAKEFUN_OUTPUT_DIR/entry.txt` (default `/output/entry.txt`).

## License

MIT. See [LICENSE](LICENSE).
