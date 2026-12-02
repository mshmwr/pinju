// Regression test for 2026-12-02's bug report: a puzzle's tile set silently
// dropped the comma from "...incident, New Hampshire police say", even
// though the source sentence (and its Chinese translation) both had it.
// punctuationMatches() is the safety net generatePuzzlesBatch() uses to
// reject a batch entry whose tiles don't carry the source's punctuation.
import assert from "node:assert/strict";
import { punctuationMatches } from "../src/generate.js";

// --- case 1: comma present in both source and tiles -> matches ---
{
  const source = "Suspected human remains found in man's car after road rage incident, New Hampshire police say";
  const tiles = [
    "Suspected", "human", "remains", "found", "in", "man's", "car", "after",
    "road", "rage", "incident", ",", "New", "Hampshire", "police", "say",
  ];
  assert.equal(punctuationMatches(source, tiles), true);
  console.log("case 1 OK: comma present in both source and tiles matches");
}

// --- case 2: comma in source but dropped from tiles -> the actual bug ---
{
  const source = "Suspected human remains found in man's car after road rage incident, New Hampshire police say";
  const tiles = [
    "Suspected", "human", "remains", "found", "in", "man's", "car", "after",
    "road", "rage", "incident", "New", "Hampshire", "police", "say",
  ];
  assert.equal(punctuationMatches(source, tiles), false);
  console.log("case 2 OK: comma dropped from tiles is caught");
}

// --- case 3: no punctuation in source, none in tiles -> matches ---
{
  const source = "Trump says he won't let US companies build data centers outside the country";
  const tiles = ["Trump", "says", "he", "won't", "let", "US", "companies", "build", "data", "centers", "outside", "the", "country"];
  assert.equal(punctuationMatches(source, tiles), true);
  console.log("case 3 OK: punctuation-free sentence matches with no punctuation tiles");
}

// --- case 4: multiple punctuation marks, all preserved -> matches ---
{
  const source = "FAA probe zeroes in on cause of nationwide ground stop, but agency still faces tough questions.";
  const tiles = [
    "FAA", "probe", "zeroes", "in", "on", "cause", "of", "nationwide",
    "ground", "stop", ",", "but", "agency", "still", "faces", "tough", "questions", ".",
  ];
  assert.equal(punctuationMatches(source, tiles), true);
  console.log("case 4 OK: multiple punctuation marks (comma + period) all preserved matches");
}

// --- case 5: a stray extra punctuation tile not in the source -> rejected ---
{
  const source = "Storm hits coast officials warn";
  const tiles = ["Storm", "hits", "coast", ",", "officials", "warn"];
  assert.equal(punctuationMatches(source, tiles), false);
  console.log("case 5 OK: a punctuation tile not present in the source is also caught");
}

console.log("\nALL generate-punctuation TESTS PASSED");
