import { normalizeComic, rememberSuggestions } from "../lib/shelf";
import fixture from "./estante.json";

export const MOCK = true;

const STORAGE_KEY = "digitalshelf-web:mock-shelf";
const LATENCY_MS = 350;

const SESSION_LEFT_MS = 24 * 60 * 60 * 1000 - 5 * 60 * 1000;
const expireIn = Number(new URLSearchParams(window.location.search).get("expira")) || 0;

export const MOCK_STATE = {
  sessionStartedAt: expireIn ? Date.now() - SESSION_LEFT_MS + expireIn * 1000 : undefined,
  clientId: "00000000-0000-0000-0000-000000000000",
  refreshToken: "mock",
  accessToken: "mock",
  expiresAt: Number.MAX_SAFE_INTEGER,
  account: { name: "Conta de teste", email: "teste@digitalshelf.local" },
  root: { id: "mock-root", name: "Obras (teste)", path: "Obras (teste)", libraryId: fixture.libraryId },
};

const covers = new Map();
const wait = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
const clone = (value) => structuredClone(value);

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || clone(fixture);
  } catch {
    return clone(fixture);
  }
}

let shelf = load();

function commit() {
  shelf.updatedAt = Date.now();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(shelf));
  return clone(shelf);
}

export async function readShelf() {
  await wait();
  return clone(shelf);
}

export async function saveComic(input) {
  await wait();
  const index = shelf.comics.findIndex((item) => item.id === input.id);
  const previous = index >= 0 ? shelf.comics[index] : null;
  const comic = normalizeComic(input, previous);
  comic.cover = input.removeCover ? null : previous?.cover || null;
  if (index >= 0) shelf.comics[index] = comic;
  else shelf.comics.push(comic);
  rememberSuggestions(shelf, comic);
  return { result: clone(comic), shelf: commit() };
}

export async function deleteComic(comicId) {
  await wait();
  shelf.comics = shelf.comics.filter((item) => item.id !== comicId);
  return { result: true, shelf: commit() };
}

function storeCover(blob) {
  const name = `capas/mock-${crypto.randomUUID()}.jpg`;
  covers.set(name, blob);
  return name;
}

export async function uploadCover(comicId, blob) {
  await wait();
  const comic = shelf.comics.find((item) => item.id === comicId);
  if (!comic) throw new Error("Obra não encontrada.");
  comic.cover = storeCover(blob);
  return { result: clone(comic), shelf: commit() };
}

export async function uploadItemCover(comicId, itemId, blob) {
  await wait();
  const comic = shelf.comics.find((entry) => entry.id === comicId);
  const item = comic?.items.find((entry) => entry.id === itemId);
  if (!item) throw new Error("Volume não encontrado.");
  item.cover = blob ? storeCover(blob) : null;
  return { result: clone(comic), shelf: commit() };
}

export async function fetchShelfCover(cover) {
  const blob = covers.get(cover);
  if (!blob) throw new Error("Capa indisponível.");
  return blob;
}

export async function readShelfIfChanged() {
  return { shelf: await readShelf(), eTag: null };
}

export const drive = { readShelf, readShelfIfChanged, saveComic, deleteComic, uploadCover, uploadItemCover, fetchShelfCover };

export function resetMockShelf() {
  localStorage.removeItem(STORAGE_KEY);
  shelf = clone(fixture);
}
