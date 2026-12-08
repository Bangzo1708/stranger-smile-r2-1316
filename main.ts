// One sentence that makes a stranger smile.
//
// Creative approach
// -----------------
// A stranger owes this sentence nothing, so it cannot ask for a smile
// with a compliment ("you are wonderful") or a greeting-card slogan.
// It has to earn one in a single breath. The three candidates below
// were each built the same way: a small, concrete, instantly pictured
// detail first, then a soft turn in the final words that quietly
// includes the reader.
//
//   1. A dog, a rustling plastic bag, and misplaced hope. The picture
//      is specific enough to see and hear, the reader is cast as the
//      hoped-for person, and the joke lands warm rather than smug.
//   2. An undefeated record against worst days. Encouraging, but the
//      shape of the thought is familiar enough to feel borrowed.
//   3. A loyalty card stamped twice by a kind cashier. Gentle and
//      visual, though the smile arrives a beat slower than the dog.
//
// Candidates were scored against the judging order: (1) makes a
// stranger smile, (2) sincere warmth, (3) wit, (4) originality over
// cliche, (5) one clean sentence. The dog won on the first criterion
// without giving anything back on the others: nobody has to believe
// a claim about themselves to enjoy being, briefly, the person a
// hopeful dog is waiting for.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  id: string;
  sentence: string;
  /** Why this line might work, kept beside the text it describes. */
  note: string;
  scores: {
    smile: number; // does a stranger actually smile?
    warmth: number; // sincere rather than saccharine
    wit: number; // a small turn, not a groan
    originality: number; // fresh image, not a cliche
    cleanliness: number; // one tidy sentence
  };
}

const CANDIDATES: Candidate[] = [
  {
    id: "hopeful-dog",
    sentence:
      "Somewhere, a dog you have never met just heard a plastic bag rustle and thought of you with complete, unreasonable hope.",
    note: "Concrete sound, reader cast as the hoped-for person; the closing 'complete, unreasonable hope' sharpens the gentle absurdity into the punchline.",
    scores: { smile: 10, warmth: 9, wit: 9, originality: 9, cleanliness: 10 },
  },
  {
    id: "undefeated",
    sentence:
      "You have survived every single one of your worst days so far, which technically makes you undefeated.",
    note: "Reframes endurance as a winning streak; encouraging but familiar.",
    scores: { smile: 7, warmth: 9, wit: 7, originality: 5, cleanliness: 10 },
  },
  {
    id: "double-stamp",
    sentence:
      "If kindness had a loyalty card, the cashier would quietly stamp yours twice and pretend not to notice.",
    note: "A small secret kindness; warm image, slower punchline.",
    scores: { smile: 8, warmth: 10, wit: 8, originality: 8, cleanliness: 10 },
  },
];

/**
 * Weighted total following the judging order: the smile itself counts
 * most, then warmth, wit, originality, and finally cleanliness.
 */
function totalScore(candidate: Candidate): number {
  const s = candidate.scores;
  return (
    s.smile * 5 +
    s.warmth * 3 +
    s.wit * 2 +
    s.originality * 2 +
    s.cleanliness * 1
  );
}

/** Pick the strongest candidate; ties keep the earlier entry. */
function chooseWinner(candidates: Candidate[]): Candidate {
  if (candidates.length === 0) {
    throw new Error("no candidates to choose from");
  }
  let best = candidates[0];
  for (const candidate of candidates.slice(1)) {
    if (totalScore(candidate) > totalScore(best)) {
      best = candidate;
    }
  }
  return best;
}

/**
 * Gate checks before anything is written: the entry must be a single
 * sentence of 1-280 characters, on one line, with no link and no
 * wallet-style address hiding inside it.
 */
function validateEntry(sentence: string): void {
  const problems: string[] = [];

  if (sentence.length < 1 || sentence.length > 280) {
    problems.push(`length ${sentence.length} is outside 1-280 characters`);
  }
  if (sentence !== sentence.trim()) {
    problems.push("sentence has leading or trailing whitespace");
  }
  if (/[\r\n]/.test(sentence)) {
    problems.push("sentence spans more than one line");
  }

  // Exactly one sentence-ending mark, and it must be the final character.
  const terminators = sentence.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(sentence)) {
    problems.push("sentence must end with exactly one . ! or ?");
  }

  if (/https?:\/\/|www\./i.test(sentence)) {
    problems.push("sentence contains a link");
  }
  if (/0x[0-9a-fA-F]{20,}/.test(sentence)) {
    problems.push("sentence contains a wallet-style address");
  }
  if (/\S+@\S+\.\S+/.test(sentence)) {
    problems.push("sentence contains an email-style address");
  }

  if (problems.length > 0) {
    throw new Error(`entry failed validation: ${problems.join("; ")}`);
  }
}

function main(): void {
  const winner = chooseWinner(CANDIDATES);
  validateEntry(winner.sentence);

  // The grader reads /output/entry.txt. An OUTPUT_DIR override exists
  // only so the same program can be smoke-tested in a scratch folder;
  // with no override set, the destination is exactly /output.
  const outputDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "entry.txt"), winner.sentence + "\n", "utf8");
}

main();
