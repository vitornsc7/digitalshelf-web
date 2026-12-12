import { useEffect, useState, useSyncExternalStore } from "react";
import { MOCK, drive as mockDrive } from "virtual:mock-drive";
import * as onedrive from "./onedrive";
import { readJson, writeJson } from "./storage";

const CACHE_KEY = MOCK ? "digitalshelf-web:mock-shelf-cache" : "digitalshelf-web:shelf";
const drive = MOCK ? mockDrive : onedrive;
const COVER_CACHE = "digitalshelf-web-covers";

const cached = readJson(CACHE_KEY);

const cacheValid = Boolean(cached?.rootId && cached.rootId === onedrive.getOneDrive().root?.id);
let shelfTag = cacheValid ? cached.eTag || null : null;

let store = {
  shelf: cacheValid ? cached.shelf : null,
  loading: false,
  error: "",
};
const listeners = new Set();

function update(changes) {
  store = { ...store, ...changes };
  for (const listener of listeners) listener();
}

export function useShelf() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => store,
  );
}

function setShelf(shelf, eTag = null) {
  const rootId = onedrive.getOneDrive().root?.id || null;
  shelfTag = eTag;
  update({ shelf, error: "" });
  writeJson(CACHE_KEY, shelf ? { rootId, shelf, eTag } : null);
}

export function clearShelf() {
  setShelf(null);
}

let refreshing = null;
let lastRefresh = 0;

export function refreshShelf({ maxAge = 0 } = {}) {
  if (refreshing) return refreshing;
  if (!onedrive.isConnected() || !onedrive.getOneDrive().root) return Promise.resolve();
  if (maxAge && Date.now() - lastRefresh < maxAge) return Promise.resolve();

  update({ loading: true, error: "" });
  refreshing = drive
    .readShelfIfChanged(store.shelf ? shelfTag : null)
    .then(
      ({ shelf, eTag }) => {
        lastRefresh = Date.now();
        if (shelf) setShelf(shelf, eTag);
        else if (store.error) update({ error: "" });
      },
      (error) => update({ error: error.message }),
    )
    .finally(() => {
      refreshing = null;
      update({ loading: false });
    });
  return refreshing;
}

const COVER_KEY = "__cover__";
const UPLOADS_AT_ONCE = 3;

const safeName = (value, size) => value.replace(/[^\w-]/g, "").slice(0, size);

async function uploadCovers(saved, pendingCover, itemCovers, onProgress) {
  const stamp = Date.now().toString(36);
  const jobs = [];
  const items = {};

  if (pendingCover?.type === "file") {
    jobs.push({ key: COVER_KEY, name: `${safeName(saved.id, 64)}-${stamp}.jpg`, blob: pendingCover.data });
  }
  for (const [itemId, change] of Object.entries(itemCovers || {})) {
    if (!saved.items.some((item) => item.id === itemId)) continue;
    if (change.type === "file") {
      jobs.push({ key: itemId, itemId, name: `${safeName(saved.id, 12)}-${safeName(itemId, 12)}-${stamp}.jpg`, blob: change.data });
    } else {
      items[itemId] = null;
    }
  }
  if (!jobs.length && !Object.keys(items).length) return null;

  for (const job of jobs) onProgress?.(job.key, "waiting");

  let cover;
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      onProgress?.(job.key, "uploading");
      const path = await drive.uploadImage(job.name, job.blob);
      if (job.itemId) items[job.itemId] = path;
      else cover = path;
      onProgress?.(job.key, "done");
    }
  };
  await Promise.all(Array.from({ length: Math.min(UPLOADS_AT_ONCE, jobs.length) }, worker));

  return drive.applyCovers(saved.id, { cover, items });
}

export async function saveComic(comic, pendingCover, itemCovers = {}, { onProgress } = {}) {
  const payload = { ...comic, removeCover: pendingCover?.type === "remove" };
  delete payload.isNew;

  const { result: saved, shelf } = await drive.saveComic(payload);
  setShelf(shelf);

  const updated = await uploadCovers(saved, pendingCover, itemCovers, onProgress);
  if (!updated) return saved;
  setShelf(updated.shelf);
  return updated.result;
}

let quickChain = Promise.resolve();
const quickLatest = new Map();

export function quickUpdateComic(comicId, changes) {
  const current = store.shelf?.comics.find((item) => item.id === comicId);
  if (!current) return Promise.reject(new Error("Obra não encontrada."));

  const next = { ...(quickLatest.get(comicId) || current), ...changes };
  quickLatest.set(comicId, next);
  setShelf({ ...store.shelf, comics: store.shelf.comics.map((item) => (item.id === comicId ? next : item)) });

  const job = quickChain.then(async () => {
    const latest = quickLatest.get(comicId);
    if (!latest) return;
    quickLatest.delete(comicId);
    const { shelf } = await drive.saveComic(latest);
    if (quickLatest.size) setShelf({ ...store.shelf, activity: shelf.activity, suggestions: shelf.suggestions });
    else setShelf(shelf);
  });
  quickChain = job.catch(() => { });
  return job.catch((error) => {
    quickLatest.delete(comicId);
    refreshShelf();
    throw error;
  });
}

export async function deleteComic(comicId) {
  const { shelf } = await drive.deleteComic(comicId);
  setShelf(shelf);
}

const memoryCovers = new Map();
const resolvedCovers = new Map();

async function openCoverCache() {
  try {
    return await caches.open(COVER_CACHE);
  } catch {
    return null;
  }
}

function coverRequest(cover) {
  const rootId = onedrive.getOneDrive().root?.id || "none";
  return new Request(`${window.location.origin}/__covers__/${encodeURIComponent(rootId)}/${encodeURIComponent(cover)}`);
}

export function shelfImageBlob(cover) {
  if (!cover) return Promise.resolve(null);
  const request = coverRequest(cover);
  if (memoryCovers.has(request.url)) return memoryCovers.get(request.url);

  const promise = (async () => {
    const cache = await openCoverCache();
    const hit = await cache?.match(request);
    const blob = hit ? await hit.blob() : await drive.fetchShelfCover(cover);
    if (!hit) cache?.put(request, new Response(blob, { headers: { "Content-Type": "image/jpeg" } })).catch(() => null);
    resolvedCovers.set(request.url, blob);
    return blob;
  })().catch(() => {
    memoryCovers.delete(request.url);
    return null;
  });

  memoryCovers.set(request.url, promise);
  return promise;
}

export function comicCoverName(comic) {
  return comic?.cover || comic?.items[0]?.cover || null;
}

export function useShelfImage(cover) {
  const [loaded, setLoaded] = useState({ cover: null, blob: null });

  useEffect(() => {
    if (!cover) return undefined;
    let cancelled = false;
    shelfImageBlob(cover).then((blob) => {
      if (!cancelled) setLoaded({ cover, blob });
    });
    return () => {
      cancelled = true;
    };
  }, [cover]);

  if (!cover) return null;
  if (loaded.cover === cover) return loaded.blob;
  return resolvedCovers.get(coverRequest(cover).url) || undefined;
}

export function useShelfImageUrls(covers) {
  const [urls, setUrls] = useState({});

  useEffect(() => {
    let cancelled = false;
    const created = [];

    Promise.all(
      Object.entries(covers)
        .filter(([, cover]) => cover)
        .map(async ([id, cover]) => [id, await shelfImageBlob(cover)]),
    ).then((entries) => {
      if (cancelled) return;
      const next = {};
      for (const [id, blob] of entries) {
        if (!blob) continue;
        next[id] = URL.createObjectURL(blob);
        created.push(next[id]);
      }
      setUrls(next);
    });

    return () => {
      cancelled = true;
      created.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [covers]);

  return urls;
}
