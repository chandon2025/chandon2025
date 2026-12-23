const STOP_WORDS = new Set([
  "the", "and", "for", "with", "near", "from", "that", "this", "was", "were",
  "are", "has", "have", "had", "not", "but", "its", "my", "our", "your", "out",
  "off", "over", "into", "onto", "left", "seen", "last", "lost", "found", "item",
  "very", "some", "any", "all", "can", "will", "just", "about", "after", "before",
]);

export function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

export function jaccardSimilarity(a: string, b: string): number {
  const tokensA = new Set(tokenize(a));
  const tokensB = new Set(tokenize(b));

  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let intersection = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) {
      intersection++;
    } else {
      // Partial prefix match for minor inflection/plural differences
      for (const other of tokensB) {
        if (
          token.length >= 4 &&
          other.length >= 4 &&
          (token.startsWith(other) || other.startsWith(token))
        ) {
          intersection += 0.7;
          break;
        }
      }
    }
  }

  const union = tokensA.size + tokensB.size - Math.min(intersection, Math.min(tokensA.size, tokensB.size));
  return union > 0 ? Math.min(1, intersection / union) : 0;
}

export function categorySimilarity(catA: string, catB: string): number {
  const normA = catA.trim().toLowerCase();
  const normB = catB.trim().toLowerCase();
  if (!normA || !normB) return 0;
  if (normA === normB) return 1;
  return jaccardSimilarity(normA, normB);
}

export function dateProximityScore(
  dateA: Date,
  dateB: Date,
  maxDaysWindow = 90
): number {
  const diffMs = Math.abs(dateA.getTime() - dateB.getTime());
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  if (diffDays <= 1) return 1;
  if (diffDays >= maxDaysWindow) return 0;
  return Math.max(0, 1 - diffDays / maxDaysWindow);
}

export function getSharedKeywords(a: string, b: string, limit = 5): string[] {
  const setA = new Set(tokenize(a));
  const setB = new Set(tokenize(b));
  const shared: string[] = [];
  for (const token of setA) {
    if (setB.has(token)) {
      shared.push(token);
      if (shared.length >= limit) break;
    }
  }
  return shared;
}
