// Regression tests for generatePuzzlesBatch()'s tokenization safety nets.
//
// punctuationMatches(): 2026-12-02's bug report — a puzzle's tile set
// silently dropped the comma from "...incident, New Hampshire police say",
// even though the source sentence (and its Chinese translation) both had it.
//
// hasSplitContraction(): 2026-12-04's bug report — "World's" got split into
// three tiles ("World" + "'" + "s") instead of staying one tile, even though
// other instances ("man's") correctly kept a possessive attached.
import assert from "node:assert/strict";
import { punctuationMatches, hasSplitContraction } from "../src/generate.js";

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

// --- case 6: possessive split into 3 tokens -> the actual bug ---
{
  const tiles = [
    "‘", "Do", "not", "ignore", "this", "’", ":", "World", "’", "s",
    "biggest", "tech", ",", "AI", "firms", "urge", "adoption", "of", "advanced", "encryption",
  ];
  assert.equal(hasSplitContraction(tiles), true);
  console.log("case 6 OK: 'World' + apostrophe + 's' split into 3 tiles is caught");
}

// --- case 7: possessive correctly kept as one tile -> not flagged ---
{
  const tiles = ["Suspected", "human", "remains", "found", "in", "man's", "car"];
  assert.equal(hasSplitContraction(tiles), false);
  console.log("case 7 OK: 'man's' kept as one tile is not flagged");
}

// --- case 8: a genuine quotation mark is not confused with a split contraction ---
{
  const tiles = ["‘", "Do", "not", "ignore", "this", "’", ":", "World's", "biggest", "tech"];
  assert.equal(hasSplitContraction(tiles), false);
  console.log("case 8 OK: real quotation marks around a quoted phrase aren't flagged");
}

// --- case 9: a split contraction (not just possessive) is also caught ---
{
  const tiles = ["Trump", "says", "he", "will", "not", "let"]; // control: no split at all
  assert.equal(hasSplitContraction(tiles), false);
  const splitTiles = ["Trump", "says", "he", "won", "'", "t", "let"];
  assert.equal(hasSplitContraction(splitTiles), true);
  console.log("case 9 OK: a split contraction (won't -> won+'+t) is also caught");
}

console.log("\nALL generate-punctuation TESTS PASSED");
