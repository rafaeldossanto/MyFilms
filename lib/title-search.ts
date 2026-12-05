interface SearchTitle {
  title: string;
  original?: string | null;
}

function normalizeTitle(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function titleForms(film: SearchTitle) {
  return film.original ? [normalizeTitle(film.title), normalizeTitle(film.original)] : [normalizeTitle(film.title)];
}

function exactRank(title: string, query: string) {
  if (title === query) return 0;
  if (query.length < 2) return Infinity;
  if (query.length <= 3) {
    return title.startsWith(query) || title.includes(` ${query}`) ? 1 : Infinity;
  }
  return title.includes(query) ? 1 : Infinity;
}

export function titleContainsQuery(film: SearchTitle, query: string) {
  const normalized = normalizeTitle(query);
  return !normalized || titleForms(film).some((title) => Number.isFinite(exactRank(title, normalized)));
}

// Count adjacent transpositions as one edit, alongside insertions, removals, and substitutions.
function editDistance(title: string, query: string) {
  let beforePrevious = new Array<number>(query.length + 1);
  let previous = Array.from({ length: query.length + 1 }, (_, column) => column);
  let current = new Array<number>(query.length + 1);

  for (let row = 1; row <= title.length; row++) {
    current[0] = row;
    for (let column = 1; column <= query.length; column++) {
      const same = title[row - 1] === query[column - 1];
      current[column] = Math.min(current[column - 1] + 1, previous[column] + 1, previous[column - 1] + Number(!same));
      if (row > 1 && column > 1 && title[row - 1] === query[column - 2] && title[row - 2] === query[column - 1]) {
        current[column] = Math.min(current[column], beforePrevious[column - 2] + 1);
      }
    }
    [beforePrevious, previous, current] = [previous, current, beforePrevious];
  }

  return previous[query.length];
}

function approximateRank(title: string, query: string, limit: number) {
  const words = title.split(" ");
  let bestDistance = Infinity;

  for (let start = 0; start < words.length; start++) {
    let candidate = words[start];
    for (let end = start; candidate.length <= query.length + limit; end++) {
      if (candidate.length >= query.length - limit) {
        bestDistance = Math.min(bestDistance, editDistance(candidate, query));
      }
      if (end + 1 === words.length) break;
      candidate += ` ${words[end + 1]}`;
    }
  }

  return bestDistance <= limit ? 2 + bestDistance : Infinity;
}

export function searchFilmTitles<T extends SearchTitle>(films: readonly T[], query: string): T[] {
  const normalized = normalizeTitle(query);
  if (!normalized) return [...films];

  // Short queries use literal matches to avoid flooding the results with approximate matches.
  const limit = normalized.length < 5 ? 0 : Math.min(3, Math.floor(normalized.length / 4));

  return films.map((film) => {
    const titles = titleForms(film);
    const literalRank = Math.min(...titles.map((title) => exactRank(title, normalized)));
    const rank = limit > 0 && !Number.isFinite(literalRank)
      ? Math.min(...titles.map((title) => approximateRank(title, normalized, limit)))
      : literalRank;
    return { film, rank };
  })
    .filter(({ rank }) => Number.isFinite(rank))
    .sort((left, right) => left.rank - right.rank)
    .map(({ film }) => film);
}
