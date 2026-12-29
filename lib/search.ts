interface Searchable {
  title: string;
  location: string;
  status: string;
  area?: string;
  description?: string;
}

const IGNORED = new Set(["a", "an", "at", "for", "in", "near", "of", "on", "the", "to"]);

const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** True when every meaningful word of the query appears in the property. */
export function matchesSearch(property: Searchable, query: string): boolean {
  // Joined without spaces so "Rajbagh" also finds "RAJ BAGH".
  const haystack = words(
    [
      property.title,
      property.location,
      property.status,
      property.area,
      property.description,
    ].join(" ")
  ).join("");

  return words(query)
    .filter((word) => !IGNORED.has(word))
    .every(
      (word) =>
        haystack.includes(word) ||
        // "houses" should find "house"
        (word.length > 3 && word.endsWith("s") && haystack.includes(word.slice(0, -1)))
    );
}
