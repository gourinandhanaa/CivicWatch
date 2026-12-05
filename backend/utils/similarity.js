// Helpers for spotting near-duplicate issue reports.

const normalize = (text = '') =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const tokens = (text) => new Set(normalize(text).split(' ').filter((t) => t.length > 2));

// Jaccard similarity of word sets: 0 (nothing shared) .. 1 (identical)
const similarity = (a, b) => {
  const A = tokens(a);
  const B = tokens(b);
  if (!A.size || !B.size) return 0;
  let shared = 0;
  A.forEach((t) => B.has(t) && shared++);
  return shared / (A.size + B.size - shared);
};

const THRESHOLD = 0.6;

// Two reports are "the same issue" if the normalized title and location match
// exactly, or their combined title+description+location wording is similar enough.
const isSameIssue = (a, b) => {
  if (
    normalize(a.title) === normalize(b.title) &&
    normalize(a.location) === normalize(b.location)
  ) {
    return true;
  }
  const textA = `${a.title} ${a.description} ${a.location}`;
  const textB = `${b.title} ${b.description} ${b.location}`;
  return similarity(textA, textB) >= THRESHOLD;
};

module.exports = { normalize, similarity, isSameIssue };
