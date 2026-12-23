// One Sentence: The Text Message You Wish You Had Sent
// Generates candidates across five families, scores them against the
// judging criteria, runs a seeded tournament, tries compressions of the
// finalists, validates the winner as exactly one sentence, and writes it
// to entry.txt. No dependencies; Node >= 22 (native TypeScript stripping).

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Family = "apology" | "gratitude" | "confession" | "goodbye" | "ordinary-moment";

interface Candidate {
  family: Family;
  text: string;
}

// 30 candidates, 6 per family. Every draft is written the way a person
// actually types a text they then delete: lowercase, one breath, one
// concrete detail carrying the feeling, no explanation around it.
const CANDIDATES: Candidate[] = [
  // apology — the sorry that arrived too late to send
  { family: "apology", text: "sorry i laughed when you told me in the car, i just didn't know how else to keep from crying" },
  { family: "apology", text: "sorry i said i was fine at the airport, i cried before i even got to security" },
  { family: "apology", text: "i should have stayed after your dad's funeral instead of saying i had work in the morning" },
  { family: "apology", text: "sorry i read your message at 2am and answered three days later like it didn't matter" },
  { family: "apology", text: "i was embarrassed about the money so i stopped replying, and that was worse than just telling you" },
  { family: "apology", text: "sorry i made the hospital waiting room about me when you were the one who was scared" },

  // gratitude — thanks owed for a small, specific kindness
  { family: "gratitude", text: "thanks for pretending not to notice i was crying on the train, i think about that more than you know" },
  { family: "gratitude", text: "you left soup outside my door that winter and never mentioned it, but i have never forgotten" },
  { family: "gratitude", text: "thanks for driving me home from that party and not asking why i was shaking" },
  { family: "gratitude", text: "i never thanked you for sitting with me in the parking lot until i could breathe again" },
  { family: "gratitude", text: "thanks for remembering how i take my coffee even after we stopped talking every day" },
  { family: "gratitude", text: "you covered my shift when mom was sick and told everyone it was no big deal, but it was" },

  // confession — the true reason, admitted only in a draft
  { family: "confession", text: "your charger is still in my glove box and i haven't returned it because then i'd have no reason to text you" },
  { family: "confession", text: "i practiced saying i love you in the elevator and then just asked if you wanted coffee" },
  { family: "confession", text: "i still check if your light is on when i walk home, even though i take the long way now" },
  { family: "confession", text: "i kept your voicemail from march and sometimes play it just to hear you say my name normally" },
  { family: "confession", text: "i wasn't busy that friday, i was scared that seeing you would make leaving harder" },
  { family: "confession", text: "every time something funny happens at work i open our chat before i remember" },

  // goodbye — the ending acknowledged through an object or a room
  { family: "goodbye", text: "mom asked if you're coming for christmas and i said maybe because i didn't want to say it out loud yet" },
  { family: "goodbye", text: "i finally took your toothbrush out of the cup and the bathroom looks wrong without it" },
  { family: "goodbye", text: "i drove past the lake house today and didn't stop, so i guess that's progress" },
  { family: "goodbye", text: "your side of the closet is empty now and i still leave the light on for no reason" },
  { family: "goodbye", text: "i deleted our playlist at a red light and then sat there through the green" },
  { family: "goodbye", text: "this is the last draft, i hope the city is kind to you in all the ways i wasn't" },

  // ordinary-moment — nothing happened, and that is the whole point
  { family: "ordinary-moment", text: "the bakery under your old apartment finally reopened and you were the first person i wanted to tell" },
  { family: "ordinary-moment", text: "i bought too many oranges again because i forgot you don't live here to eat the other half" },
  { family: "ordinary-moment", text: "the song from that gas station came on and i sat in the car until it finished" },
  { family: "ordinary-moment", text: "i made tea in your blue mug today and it tasted like every sunday we wasted doing nothing" },
  { family: "ordinary-moment", text: "someone at the market had your laugh and i turned around way too fast" },
  { family: "ordinary-moment", text: "i found your grocery list in my coat pocket, milk and batteries and that cheap chocolate you liked" },
];

// ---------------------------------------------------------------- scoring
// The judge reads for three things: it sounds like a real unsent text, it
// holds one concrete human moment, and the feeling lands at once. Each
// criterion is scored from observable features of the draft itself.

const CONCRETE = [
  "bakery", "apartment", "charger", "glove box", "airport", "security",
  "train", "soup", "door", "parking lot", "coffee", "shift", "elevator",
  "voicemail", "chat", "christmas", "toothbrush", "bathroom", "lake house",
  "closet", "playlist", "red light", "oranges", "gas station", "mug",
  "market", "grocery list", "coat pocket", "batteries", "chocolate",
  "hospital", "waiting room", "funeral", "car", "light", "tea", "song",
  "money", "message", "party", "winter", "kitchen", "cup",
];

// A small change in the world is what makes someone reach for their phone:
// something reopened, emptied, got deleted, finally happened.
const TURNING_POINT = [
  "finally", "reopened", "empty now", "deleted", "took your", "didn't stop",
  "again", "still", "never", "forgot", "found", "came on", "asked if",
];

// Feeling shown through behaviour rather than named outright.
const SHOWN_FEELING = [
  "wanted to tell", "first person", "no reason to text", "turned around",
  "sat there", "sat in the car", "open our chat", "check if your light",
  "leave the light on", "didn't want to say", "play it just to hear",
  "think about that", "never forgotten", "eat the other half",
];

// Named, heavy emotion reads as written-for-an-audience, not typed at 1am.
const TOLD_FEELING = [
  "crying", "cried", "scared", "embarrassed", "shaking", "i love you",
  "i miss you", "sorry", "thanks", "thanked",
];

const MELODRAMA = [
  "forever", "always", "soul", "destiny", "shattered", "broken heart",
  "never love", "last draft", "kind to you", "progress", "wasted",
  "looks wrong", "for no reason",
];

const CLICHE = ["i miss you", "wish you were here", "thinking of you", "hope you're well"];

function hits(text: string, phrases: string[]): number {
  return phrases.filter((p) => text.includes(p)).length;
}

interface Scored extends Candidate {
  score: number;
  parts: Record<string, number>;
}

function score(c: Candidate): Scored {
  const t = c.text;
  const len = t.length;
  const parts: Record<string, number> = {};

  // Real-text voice: lowercase opening, contractions, first and second
  // person both present (a text is always addressed to someone).
  parts.voice =
    (/^[a-z]/.test(t) ? 2 : 0) +
    (/\b\w+'(t|s|re|ve|d|m)\b/.test(t) ? 2 : 0) +
    (/\bi\b/.test(t) ? 1.5 : 0) +
    (/\byou(r)?\b/.test(t) ? 1.5 : 0) +
    (!/[.!?]$/.test(t) ? 1 : 0); // unsent drafts rarely end with a full stop

  // One concrete moment: a place, object, or time the reader can picture.
  // The first detail carries the sentence; extra ones dilute it.
  const concrete = hits(t, CONCRETE);
  parts.concrete = concrete === 0 ? 0 : 4 + Math.min(concrete - 1, 2) * 1.25;
  if (/\b(2am|march|friday|sunday|christmas|winter|morning|today|tonight)\b/.test(t)) {
    parts.concrete += 1; // a pinned-down time sharpens the moment
  }

  // The feeling, recognised at once: shown beats told.
  parts.feeling = hits(t, SHOWN_FEELING) * 3 + Math.min(hits(t, TURNING_POINT), 2) * 1.5;
  parts.restraint = 4 - hits(t, TOLD_FEELING) * 1.1 - hits(t, MELODRAMA) * 1.6 - hits(t, CLICHE) * 3;

  // Length: long enough for a moment, short enough to be one breath.
  // Peak near 105 characters, fading either side of the 90-150 window.
  parts.length = 5 * Math.exp(-((len - 105) ** 2) / (2 * 42 ** 2));
  if (len > 150) parts.length -= (len - 150) / 25;

  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  return { ...c, score: Math.round(total * 100) / 100, parts };
}

// ------------------------------------------------------------- tournament
// Seeded single-elimination bracket over the top 16. A head-to-head is
// decided criterion by criterion (voice, concrete, feeling, restraint,
// length); the composite score breaks a tied ballot.
function duel(a: Scored, b: Scored): Scored {
  let ballot = 0;
  for (const key of Object.keys(a.parts)) {
    if (a.parts[key] > b.parts[key]) ballot++;
    else if (b.parts[key] > a.parts[key]) ballot--;
  }
  if (ballot !== 0) return ballot > 0 ? a : b;
  return a.score >= b.score ? a : b;
}

function tournament(seeded: Scored[]): { winner: Scored; rounds: string[] } {
  const rounds: string[] = [];
  let alive = seeded;
  let round = 1;
  while (alive.length > 1) {
    const next: Scored[] = [];
    const lines: string[] = [];
    for (let i = 0; i < alive.length / 2; i++) {
      const a = alive[i];
      const b = alive[alive.length - 1 - i];
      const w = duel(a, b);
      next.push(w);
      lines.push(`  [${a.family}] "${a.text}" (${a.score}) vs [${b.family}] "${b.text}" (${b.score}) -> ${w.family}`);
    }
    rounds.push(`round ${round} (${alive.length} -> ${next.length}):\n${lines.join("\n")}`);
    alive = next.sort((x, y) => y.score - x.score);
    round++;
  }
  return { winner: alive[0], rounds };
}

// ------------------------------------------------------------ compressions
// Finalists get mechanical tightening passes: drop filler adverbs and
// softeners. A compression is only kept if it scores higher than the
// original AND keeps at least one concrete detail — shorter is not
// better if the moment disappears with the words.
const FILLER: Array<[RegExp, string]> = [
  [/\bfinally /, ""],
  [/\bstill /, ""],
  [/\bjust /, ""],
  [/\bway too /, "too "],
  [/\bthat cheap /, "that "],
  [/\beven /, ""],
  [/\breally /, ""],
  [/\bactually /, ""],
];

function compressions(c: Scored): Scored[] {
  const variants = new Set<string>();
  for (const [pattern, replacement] of FILLER) {
    if (pattern.test(c.text)) variants.add(c.text.replace(pattern, replacement));
  }
  // All fillers at once, for drafts carrying several.
  let stripped = c.text;
  for (const [pattern, replacement] of FILLER) stripped = stripped.replace(pattern, replacement);
  if (stripped !== c.text) variants.add(stripped);
  return [...variants]
    .map((text) => score({ family: c.family, text }))
    .filter((v) => hits(v.text, CONCRETE) >= 1)
    .sort((a, b) => b.score - a.score);
}

// -------------------------------------------------------------- validator
// The brief, checked mechanically: one sentence only, at most 240
// characters, no second sentence hiding behind an abbreviation or a
// stray full stop, no line breaks, nothing that reads as explanation.
function validate(text: string): string[] {
  const problems: string[] = [];
  if (text.trim() !== text || text.length === 0) problems.push("empty or padded");
  if (text.length > 240) problems.push(`too long: ${text.length} > 240 chars`);
  if (/[\n\r]/.test(text)) problems.push("contains a line break");
  const terminal = text.match(/[.!?]/g) ?? [];
  if (terminal.length > 1) problems.push(`more than one terminal mark (${terminal.length})`);
  if (terminal.length === 1 && !/[.!?]$/.test(text)) {
    problems.push("terminal punctuation is not at the end: a second sentence follows");
  }
  if (/\b(mr|mrs|ms|dr|st|vs|etc|e\.g|i\.e)\b/i.test(text)) {
    problems.push("abbreviation risks reading as a second sentence");
  }
  if (text.split(/\s+/).length < 4) problems.push("too few words to hold a moment");
  if (/[#@]|https?:/.test(text)) problems.push("hashtag, mention, or link: not a text message");
  return problems;
}

// ------------------------------------------------------------------- main
function main(): void {
  const families = new Set(CANDIDATES.map((c) => c.family));
  console.log(`candidates: ${CANDIDATES.length} across ${families.size} families (${[...families].join(", ")})`);

  // Every draft must itself obey the brief before it may compete.
  const legal = CANDIDATES.filter((c) => {
    const problems = validate(c.text);
    if (problems.length) console.log(`  rejected [${c.family}] "${c.text}": ${problems.join("; ")}`);
    return problems.length === 0;
  });
  console.log(`legal one-sentence drafts: ${legal.length}/${CANDIDATES.length}`);

  const ranked = legal.map(score).sort((a, b) => b.score - a.score);
  console.log("\ntop 10 by composite score:");
  ranked.slice(0, 10).forEach((c, i) => {
    const p = c.parts;
    console.log(
      `${String(i + 1).padStart(2)}. ${c.score.toFixed(2)} [${c.family}] ${c.text.length} chars` +
        ` voice=${p.voice.toFixed(1)} concrete=${p.concrete.toFixed(1)} feeling=${p.feeling.toFixed(1)}` +
        ` restraint=${p.restraint.toFixed(1)} length=${p.length.toFixed(1)}\n    "${c.text}"`,
    );
  });

  const { winner, rounds } = tournament(ranked.slice(0, 16));
  console.log(`\ntournament:\n${rounds.join("\n")}`);
  console.log(`\ntournament winner [${winner.family}] (${winner.score}): "${winner.text}"`);

  // Tighten the winner and the other finalists; keep a compression only
  // when it genuinely outscores its original.
  let final = winner;
  console.log("\ncompression attempts on the top 5:");
  for (const finalist of ranked.slice(0, 5)) {
    for (const variant of compressions(finalist)) {
      const verdict = variant.score > finalist.score ? "kept as improvement" : "rejected, scores lower";
      console.log(`  ${variant.score.toFixed(2)} vs ${finalist.score.toFixed(2)} (${verdict}): "${variant.text}"`);
      if (finalist.text === winner.text && variant.score > final.score) final = variant;
    }
  }

  const problems = validate(final.text);
  if (problems.length) throw new Error(`final entry failed validation: ${problems.join("; ")}`);
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });
  const outputPath = join(outputDir, "entry.txt");
  writeFileSync(outputPath, `${final.text}\n`, "utf8");
  console.log(`\nFINAL (${final.text.length} chars, one sentence, <= 240): ${final.text}`);
  console.log(`written to ${outputPath}`);
}

main();
