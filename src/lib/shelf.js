import { collator } from "./formats";

export function newComic() {
  return {
    id: crypto.randomUUID(),
    title: "",
    authors: [],
    year: null,
    cover: null,
    items: [],
    isNew: true,
  };
}

export function libraryKey(libraryId, path) {
  return `f:${libraryId}:${path}`;
}

export function parseLibraryKey(key) {
  const match = /^f:([^:]+):(.+)$/.exec(key || "");
  return match ? { libraryId: match[1], path: match[2] } : null;
}

export function splitList(value) {
  return String(value || "")
    .split(/[,;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

const text = (value, max = 500) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const textList = (value) =>
  Array.isArray(value) ? value.map((item) => text(item, 100)).filter(Boolean).slice(0, 50) : [];

const SUGGESTION_LIMIT = 3000;

const suggestionKey = (value) => value.toLocaleLowerCase("pt-BR");

function addSuggestions(list, values, { replace = false } = {}) {
  const result = [...list];
  const index = new Map(result.map((item, position) => [suggestionKey(item), position]));
  for (const value of values) {
    const clean = typeof value === "string" ? value.trim() : "";
    if (!clean) continue;
    const position = index.get(suggestionKey(clean));
    if (position === undefined) {
      index.set(suggestionKey(clean), result.length);
      result.push(clean);
    } else if (replace) {
      result[position] = clean;
    }
  }
  return result.slice(-SUGGESTION_LIMIT);
}

export function rememberSuggestions(shelf, comic) {
  const current = shelf.suggestions || {};
  shelf.suggestions = {
    authors: addSuggestions(current.authors || [], comic.authors || [], { replace: true }),
    publishers: addSuggestions(current.publishers || [], [comic.publisher], { replace: true }),
    categories: addSuggestions(current.categories || [], [comic.category], { replace: true }),
  };
}

export function collectSuggestions(shelves) {
  let authors = [];
  let publishers = [];
  let categories = [];

  for (const shelf of shelves) {
    if (!shelf) continue;
    const saved = shelf.suggestions || {};
    const comics = shelf.comics || [];
    authors = addSuggestions(authors, [...comics.flatMap((comic) => comic.authors || []), ...(saved.authors || [])]);
    publishers = addSuggestions(publishers, [...comics.map((comic) => comic.publisher), ...(saved.publishers || [])]);
    categories = addSuggestions(categories, [...comics.map((comic) => comic.category), ...(saved.categories || [])]);
  }

  return {
    authors: authors.sort(collator.compare),
    publishers: publishers.sort(collator.compare),
    categories: categories.sort(collator.compare),
  };
}

export function completionFor(options, typed) {
  if (!typed || !options?.length) return null;
  const key = suggestionKey(typed);
  return options.find((option) => option.length > typed.length && suggestionKey(option).startsWith(key)) || null;
}

export function normalizeRating(value) {
  const number = Math.round(Number(value) * 2) / 2;
  return Number.isFinite(number) && number >= 0.5 && number <= 5 ? number : null;
}

export function normalizePages(value) {
  const number = Math.round(Number(value));
  return Number.isFinite(number) && number > 0 && number < 1_000_000 ? number : null;
}

export function normalizeComic(input, previous = null) {
  const now = Date.now();
  const year = Number(input?.year);

  return {
    id: text(input?.id, 64) || crypto.randomUUID(),
    title: text(input?.title, 200) || "Sem título",
    authors: textList(input?.authors),
    publisher: text(input?.publisher, 120),
    category: text(input?.category, 40),
    year: Number.isInteger(year) && year > 0 && year < 3000 ? year : null,
    notes: text(input?.notes, 10000),
    rating: normalizeRating(input?.rating),
    favorite: Boolean(input?.favorite),
    owned: Boolean(input?.owned),
    read: Boolean(input?.read),
    pages: normalizePages(input?.pages),
    cover: previous?.cover || null,
    items: Array.isArray(input?.items)
      ? input.items
        .filter(Boolean)
        .slice(0, 2000)
        .map((item, index) => {
          return {
            id: text(item.id, 64) || crypto.randomUUID(),
            title: text(item.title, 200) || `Volume ${index + 1}`,
            pages: normalizePages(item.pages),
            read: Boolean(item.read),
            owned: Boolean(item.owned),
            cover: (previous?.items || []).find((old) => old.id === item.id)?.cover || null,
          };
        })
      : [],
    createdAt: previous?.createdAt || Number(input?.createdAt) || now,
    updatedAt: now,
  };
}

export function isComicRead(comic) {
  return comic.items.length ? comic.items.every((item) => item.read) : Boolean(comic.read);
}

export function comicPages(comic) {
  if (!comic.items.length) return comic.pages || 0;
  const total = comic.items.reduce((sum, item) => sum + (item.pages || 0), 0);
  return total || comic.pages || 0;
}

export function comicPagesRead(comic) {
  if (!comic.items.length) return comic.read ? comic.pages || 0 : 0;
  const read = comic.items.reduce((sum, item) => sum + (item.read ? item.pages || 0 : 0), 0);
  return read || (isComicRead(comic) ? comic.pages || 0 : 0);
}

export function readingStatus(comic) {
  if (isComicRead(comic)) return "Lido";
  if (comic.items.length && volumesRead(comic) > 0) return "Lendo";
  return "Não lido";
}

export function ownedStatus(comic) {
  if (!comic.items.length) return comic.owned ? "all" : "none";
  const owned = comic.items.filter((item) => item.owned).length;
  if (owned === 0) return "none";
  return owned === comic.items.length ? "all" : "partial";
}

export function volumesOwned(comic) {
  return comic.items.filter((item) => item.owned).length;
}

export function volumesRead(comic) {
  return comic.items.filter((item) => item.read).length;
}

export const SHELF_FILTERS = [
  { value: "all", label: "Todos" },
  { value: "reading", label: "Lendo" },
  { value: "read", label: "Lidos" },
  { value: "unread", label: "Não lidos" },
  { value: "owned", label: "Na estante" },
  { value: "partial", label: "Estante incompleta" },
  { value: "missing", label: "Não tenho" },
  { value: "favorite", label: "Favoritos" },
];

export function isReading(comic) {
  return comic.items.length > 1 && volumesRead(comic) > 0 && !isComicRead(comic);
}

export function matchesFilter(comic, filter) {
  switch (filter) {
    case "reading":
      return isReading(comic);
    case "read":
      return isComicRead(comic);
    case "unread":
      return !isComicRead(comic);
    case "owned":
      return ownedStatus(comic) === "all";
    case "partial":
      return ownedStatus(comic) === "partial";
    case "missing":
      return ownedStatus(comic) === "none";
    case "favorite":
      return comic.favorite;
    default:
      return true;
  }
}

export const SHELF_SORTS = [
  { value: "author", label: "Autor" },
  { value: "title", label: "Título" },
  { value: "favorite", label: "Favoritos" },
  { value: "volumes", label: "Volumes" },
  { value: "rating", label: "Estrelas" },
  { value: "owned", label: "Estante" },
];

const OWNED_ORDER = { all: 0, partial: 1, none: 2 };

export function sortComics(entries, sort = "author") {
  const by = (getter) => (a, b) => collator.compare(getter(a.comic) || "\uffff", getter(b.comic) || "\uffff");
  const byTitle = by((comic) => comic.title);
  const byPublisher = by((comic) => comic.publisher);
  const byAuthor = by((comic) => comic.authors[0]);
  const byDefault = (a, b) => byAuthor(a, b) || byTitle(a, b) || byPublisher(a, b);

  const first = {
    title: (a, b) => byTitle(a, b) || byAuthor(a, b),
    favorite: (a, b) => Number(b.comic.favorite) - Number(a.comic.favorite),
    volumes: (a, b) => b.comic.items.length - a.comic.items.length,
    rating: (a, b) => (b.comic.rating || 0) - (a.comic.rating || 0),
    owned: (a, b) =>
      OWNED_ORDER[ownedStatus(a.comic)] - OWNED_ORDER[ownedStatus(b.comic)] ||
      volumesOwned(b.comic) - volumesOwned(a.comic),
  }[sort];

  return [...entries].sort((a, b) => first?.(a, b) || byDefault(a, b));
}

export function matchesQuery(comic, query) {
  const normalized = query.trim().toLocaleLowerCase("pt-BR");
  if (!normalized) return true;
  return [comic.title, comic.publisher, comic.category, ...comic.authors]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("pt-BR")
    .includes(normalized);
}

export function comicSubtitle(comic) {
  const parts = [];
  if (comic.rating) parts.push(`★ ${String(comic.rating).replace(".", ",")}`);
  if (comic.items.length > 1) parts.push(`${volumesRead(comic)}/${comic.items.length} vol.`);
  else if (comic.authors[0]) parts.push(comic.authors[0]);
  return parts.join(" · ");
}

export function computeStats(comics) {
  const stats = {
    works: comics.length,
    worksRead: 0,
    reading: 0,
    volumes: 0,
    volumesRead: 0,
    pagesRead: 0,
    pagesTotal: 0,
    favorites: 0,
    rated: 0,
    ratingSum: 0,
    ratings: Object.fromEntries([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((value) => [value, 0])),
    owned: { all: 0, partial: 0, none: 0 },
    volumesOwned: 0,
    byCategory: {},
    authors: {},
    publishers: {},
  };

  for (const comic of comics) {
    const read = isComicRead(comic);
    const volumes = Math.max(comic.items.length, 1);
    const volumesDone = comic.items.length ? volumesRead(comic) : read ? 1 : 0;
    const owned = ownedStatus(comic);

    if (read) stats.worksRead += 1;
    if (isReading(comic)) stats.reading += 1;
    stats.volumes += volumes;
    stats.volumesRead += volumesDone;
    stats.pagesRead += comicPagesRead(comic);
    stats.pagesTotal += comicPages(comic);
    if (comic.favorite) stats.favorites += 1;
    if (comic.rating) {
      stats.rated += 1;
      stats.ratingSum += comic.rating;
      stats.ratings[comic.rating] += 1;
    }
    stats.owned[owned] += 1;
    stats.volumesOwned += comic.items.length ? volumesOwned(comic) : comic.owned ? 1 : 0;

    const category = comic.category || "Sem categoria";
    stats.byCategory[category] ||= { works: 0, read: 0 };
    stats.byCategory[category].works += 1;
    if (read) stats.byCategory[category].read += 1;

    for (const author of comic.authors) {
      stats.authors[author] ||= { works: 0, read: 0 };
      stats.authors[author].works += 1;
      if (read) stats.authors[author].read += 1;
    }

    if (comic.publisher) {
      stats.publishers[comic.publisher] ||= { works: 0, read: 0 };
      stats.publishers[comic.publisher].works += 1;
      if (read) stats.publishers[comic.publisher].read += 1;
    }
  }

  stats.worksUnread = stats.works - stats.worksRead;
  stats.volumesUnread = stats.volumes - stats.volumesRead;
  stats.averageRating = stats.rated ? stats.ratingSum / stats.rated : null;
  return stats;
}

export const ACTIVITY_LIMIT = 1000;
const ACTIVITY_MERGE_MS = 2 * 60 * 1000;
const ACTIVITY_VOLUMES = 50;

function flagActivity(previous, comic, field) {
  if (!comic.items.length) {
    const before = Boolean(previous?.[field]);
    const after = Boolean(comic[field]);
    return before === after ? [] : [{ type: field, value: after, previous: before }];
  }

  const before = new Map((previous?.items || []).map((item) => [item.id, Boolean(item[field])]));
  const changed = comic.items.filter((item) => Boolean(before.get(item.id)) !== Boolean(item[field]));
  return [true, false]
    .map((value) => changed.filter((item) => Boolean(item[field]) === value))
    .filter((group) => group.length)
    .map((group) => ({
      type: field,
      value: Boolean(group[0][field]),
      previous: !group[0][field],
      total: comic.items.length,
      ids: group.map((item) => item.id),
      names: group.map((item) => item.title),
    }));
}

export function comicActivity(previous, comic) {
  const changes = [];
  if (Boolean(previous?.favorite) !== Boolean(comic.favorite)) {
    changes.push({ type: "favorite", value: Boolean(comic.favorite), previous: Boolean(previous?.favorite) });
  }
  if ((previous?.rating || 0) !== (comic.rating || 0)) {
    changes.push({ type: "rating", value: comic.rating || 0, previous: previous?.rating || 0 });
  }
  changes.push(...flagActivity(previous, comic, "read"), ...flagActivity(previous, comic, "owned"));
  return changes;
}

export function recordActivity(shelf, previous, comic, now = Date.now()) {
  const changes = comicActivity(previous, comic);
  if (!changes.length) return;

  const activity = Array.isArray(shelf.activity) ? [...shelf.activity] : [];
  const recent = (other, change) =>
    other.comicId === comic.id && other.type === change.type && now - other.at < ACTIVITY_MERGE_MS;

  for (const change of changes) {
    const { ids, names, ...rest } = change;
    const entry = { id: crypto.randomUUID(), at: now, comicId: comic.id, title: comic.title, ...rest };

    if (!ids) {
      const index = activity.findLastIndex((other) => recent(other, change) && !other.ids);
      if (index >= 0) {
        const first = activity[index];
        activity.splice(index, 1);
        if (first.previous === change.value) continue;
        entry.previous = first.previous;
      }
      activity.push(entry);
      continue;
    }

    const pending = new Map(ids.map((id, index) => [id, names[index]]));
    for (let index = activity.length - 1; index >= 0 && pending.size; index--) {
      const other = activity[index];
      if (!recent(other, change) || !other.ids || other.value === change.value) continue;
      const kept = other.ids.map((id, position) => [id, other.volumes[position]]).filter(([id]) => !pending.has(id));
      if (kept.length === other.ids.length) continue;
      for (const id of other.ids) pending.delete(id);
      if (kept.length) {
        activity[index] = {
          ...other,
          ids: kept.map(([id]) => id),
          volumes: kept.map(([, name]) => name),
          count: kept.length,
        };
      } else {
        activity.splice(index, 1);
      }
    }
    if (!pending.size) continue;

    activity.push({
      ...entry,
      ids: [...pending.keys()],
      volumes: [...pending.values()].slice(0, ACTIVITY_VOLUMES),
      count: pending.size,
    });
  }
  shelf.activity = activity.slice(-ACTIVITY_LIMIT);
}

export function collectActivity(shelves) {
  return shelves
    .flatMap((shelf) => (Array.isArray(shelf?.activity) ? shelf.activity : []))
    .sort((a, b) => b.at - a.at);
}
