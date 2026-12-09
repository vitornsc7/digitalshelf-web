import { useSyncExternalStore } from "react";
import { collator } from "./formats";
import { normalizeComic, rememberSuggestions } from "./shelf";
import { readJson, writeJson } from "./storage";
import { MOCK, MOCK_STATE } from "virtual:mock-drive";

const AUTHORITY = "https://login.microsoftonline.com/consumers/oauth2/v2.0";
const GRAPH = "https://graph.microsoft.com/v1.0";
const SCOPES = "Files.ReadWrite User.Read offline_access";
const STORAGE_KEY = "digitalshelf-web:onedrive";
const PKCE_KEY = "digitalshelf-web:pkce";
const SILENT_KEY = "digitalshelf-web:silent-login";
const SILENT_ERRORS = new Set(["login_required", "interaction_required", "consent_required"]);
const SESSION_MS = 24 * 60 * 60 * 1000;
const EXPIRY_MARGIN_MS = 5 * 60 * 1000;
const RENEW_AFTER_MS = 20 * 60 * 60 * 1000;
const RENEW_RETRY_MS = 60 * 60 * 1000;

let state = MOCK ? MOCK_STATE : readJson(STORAGE_KEY, {});
const listeners = new Set();

function setState(changes) {
  state = { ...state, ...changes };
  if (!MOCK) writeJson(STORAGE_KEY, state);
  for (const listener of listeners) listener();
}

export function getOneDrive() {
  return state;
}

export function useOneDrive() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
  );
}

export const isConnected = () => Boolean(state.refreshToken);
const CLIENT_ID = "35247ccf-1d69-4209-8146-467d9a6717fb";

export const clientId = () => CLIENT_ID;
export const redirectUri = () => `${window.location.origin}/`;

const base64Url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const randomString = (size) => base64Url(crypto.getRandomValues(new Uint8Array(size)));

async function challengeFor(verifier) {
  return base64Url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
}

function readSession(key) {
  try {
    return JSON.parse(sessionStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeSession(key, value) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

export async function startLogin({ silent = false } = {}) {
  if (MOCK) {
    window.location.assign(window.location.pathname);
    return;
  }
  const id = clientId();

  const verifier = randomString(48);
  const nonce = randomString(16);
  writeSession(PKCE_KEY, { verifier, state: nonce, silent, returnTo: window.location.pathname });

  const params = new URLSearchParams({
    client_id: id,
    response_type: "code",
    redirect_uri: redirectUri(),
    response_mode: "query",
    scope: SCOPES,
    state: nonce,
    code_challenge: await challengeFor(verifier),
    code_challenge_method: "S256",
    prompt: silent ? "none" : "select_account",
  });
  if (silent && state.account?.email) params.set("login_hint", state.account.email);

  window.location.assign(`${AUTHORITY}/authorize?${params}`);
}

export function resumeSession() {
  if (isConnected() || !state.account || readSession(SILENT_KEY)) return false;
  writeSession(SILENT_KEY, true);
  startLogin({ silent: true });
  return true;
}

async function tokenRequest(params) {
  let response;
  try {
    response = await fetch(`${AUTHORITY}/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: clientId(), scope: SCOPES, ...params }).toString(),
    });
  } catch {
    throw new Error("Sem conexão com a Microsoft. Verifique a internet.");
  }
  return { status: response.status, data: await response.json().catch(() => ({})) };
}

function tokenError(data) {
  const description = String(data?.error_description || "");
  if (["AADSTS9002326", "AADSTS9002327", "AADSTS70002"].some((code) => description.includes(code))) {
    return "No Azure, adicione este endereço como plataforma “Aplicativo de página única (SPA)”, não como Web ou Mobile.";
  }
  if (description.includes("AADSTS50011")) {
    return "O endereço de redirecionamento não está cadastrado no app do Azure.";
  }
  return description.split("\r\n")[0] || "A Microsoft recusou o login.";
}

function saveTokens(data) {
  setState({
    accessToken: data.access_token,
    refreshToken: data.refresh_token || state.refreshToken,
    expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000 - 60_000,
  });
}

async function finishRedirect() {
  const url = new URL(window.location.href);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  if (!code && !error) return;

  const pending = readSession(PKCE_KEY);
  writeSession(PKCE_KEY, null);
  window.history.replaceState(null, "", pending?.returnTo || url.pathname);

  if (!pending || pending.state !== url.searchParams.get("state")) {
    throw new Error("O login não pôde ser confirmado. Tente de novo.");
  }

  if (error) {
    if (pending.silent && SILENT_ERRORS.has(error)) return;
    throw new Error(
      error === "access_denied"
        ? "O acesso ao OneDrive não foi autorizado."
        : (url.searchParams.get("error_description") || "").split("\r\n")[0] || "A Microsoft recusou o login.",
    );
  }

  const result = await tokenRequest({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri(),
    code_verifier: pending.verifier,
  });
  if (result.status !== 200) throw new Error(tokenError(result.data));

  saveTokens(result.data);
  setState({ sessionStartedAt: Date.now(), renewTriedAt: null });
  writeSession(SILENT_KEY, null);

  const me = await graphJson("/me?$select=displayName,userPrincipalName").catch(() => null);
  if (me) setState({ account: { name: me.displayName || "", email: me.userPrincipalName || "" } });
}

let redirectResult = null;

export function completeLogin() {
  redirectResult ||= finishRedirect();
  return redirectResult;
}

export function logout() {
  setState({ accessToken: null, refreshToken: null, expiresAt: 0, account: null, root: null });
}

function expireSession() {
  setState({ accessToken: null, refreshToken: null, expiresAt: 0 });
}

export function sessionExpiresIn() {
  if (!isConnected() || !state.sessionStartedAt) return Infinity;
  return state.sessionStartedAt + SESSION_MS - EXPIRY_MARGIN_MS - Date.now();
}

export function checkSession() {
  if (sessionExpiresIn() <= 0) expireSession();
}

export function renewSession() {
  if (MOCK || !isConnected() || !state.sessionStartedAt) return false;
  if (Date.now() - state.sessionStartedAt < RENEW_AFTER_MS) return false;
  if (state.renewTriedAt && Date.now() - state.renewTriedAt < RENEW_RETRY_MS) return false;
  setState({ renewTriedAt: Date.now() });
  startLogin({ silent: true });
  return true;
}

async function accessToken() {
  if (state.accessToken && Date.now() < state.expiresAt) return state.accessToken;
  if (!state.refreshToken) throw new Error("Entre de novo na conta Microsoft em Ajustes.");

  const result = await tokenRequest({ grant_type: "refresh_token", refresh_token: state.refreshToken });

  if (result.status !== 200) {
    if (result.data?.error === "invalid_grant") expireSession();
    throw new Error("A sessão da Microsoft expirou. Entre de novo em Ajustes.");
  }

  saveTokens(result.data);
  return state.accessToken;
}

async function graph(path, options = {}) {
  const url = path.startsWith("http") ? path : `${GRAPH}${path}`;
  let token = await accessToken();

  const send = () =>
    fetch(url, {
      ...options,
      headers: { Authorization: `Bearer ${token}`, ...options.headers },
    });

  let response;
  try {
    response = await send();
  } catch {
    throw new Error("Não foi possível falar com o OneDrive. Verifique a internet.");
  }

  if (response.status === 401) {
    setState({ accessToken: null, expiresAt: 0 });
    token = await accessToken();
    response = await send();
  }

  return response;
}

async function graphJson(path, options) {
  const response = await graph(path, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data?.error?.message || `Erro do OneDrive (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

const itemPath = (itemId, relative) =>
  `/me/drive/items/${itemId}:/${relative.split("/").map(encodeURIComponent).join("/")}:`;

export async function listFolders(itemId) {
  const base = itemId ? `/me/drive/items/${itemId}` : "/me/drive/root";
  const data = await graphJson(`${base}/children?$select=id,name,folder&$top=999`);
  return data.value
    .filter((item) => item.folder && !item.name.startsWith("."))
    .map((item) => ({ id: item.id, name: item.name, childCount: item.folder.childCount }))
    .sort((a, b) => collator.compare(a.name, b.name));
}

function emptyShelf() {
  return {
    app: "DigitalShelf",
    version: 1,
    libraryId: crypto.randomUUID(),
    updatedAt: Date.now(),
    comics: [],
  };
}

async function readShelfWithTag(rootId) {
  try {
    const meta = await graphJson(`${itemPath(rootId, ".digitalshelf/estante.json")}?$select=id,eTag`);
    const response = await graph(`/me/drive/items/${meta.id}/content`, { cache: "no-store" });
    if (!response.ok) throw new Error("Não foi possível ler a estante do OneDrive.");
    const shelf = await response.json();
    return { shelf: { ...emptyShelf(), ...shelf, comics: shelf.comics || [] }, eTag: meta.eTag };
  } catch (error) {
    if (error.status === 404) return { shelf: null, eTag: null };
    throw error;
  }
}

async function writeShelf(rootId, shelf, eTag) {
  const response = await graph(`${itemPath(rootId, ".digitalshelf/estante.json")}/content`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(eTag ? { "If-Match": eTag } : {}),
    },
    body: JSON.stringify(shelf, null, 2),
  });

  if (response.status === 412) return false;
  if (!response.ok) throw new Error("Não foi possível salvar a estante no OneDrive.");
  return true;
}

export async function readShelf() {
  const root = state.root;
  if (!root) throw new Error("Escolha a pasta das obras no OneDrive.");

  let { shelf } = await readShelfWithTag(root.id);

  if (!shelf || !shelf.libraryId) {
    shelf = { ...emptyShelf(), ...(shelf || {}) };
    if (!shelf.libraryId) shelf.libraryId = crypto.randomUUID();
    await writeShelf(root.id, shelf, null);
  }

  if (root.libraryId !== shelf.libraryId) setState({ root: { ...root, libraryId: shelf.libraryId } });
  return shelf;
}

async function updateShelf(mutate) {
  const rootId = state.root?.id;
  if (!rootId) throw new Error("Escolha a pasta das obras no OneDrive.");

  for (let attempt = 0; attempt < 4; attempt++) {
    const { shelf: current, eTag } = await readShelfWithTag(rootId);
    const shelf = current || emptyShelf();
    const result = await mutate(shelf);
    shelf.updatedAt = Date.now();
    if (await writeShelf(rootId, shelf, eTag)) return { result, shelf };
  }

  throw new Error("A estante mudou em outro aparelho ao mesmo tempo. Tente de novo.");
}

export function saveComic(input) {
  return updateShelf((shelf) => {
    const index = shelf.comics.findIndex((item) => item.id === input.id);
    const previous = index >= 0 ? shelf.comics[index] : null;
    const comic = normalizeComic(input, previous);
    comic.cover = input.removeCover ? null : previous?.cover || null;

    if (index >= 0) shelf.comics[index] = comic;
    else shelf.comics.push(comic);
    rememberSuggestions(shelf, comic);
    return comic;
  });
}

export function deleteComic(comicId) {
  return updateShelf((shelf) => {
    shelf.comics = shelf.comics.filter((item) => item.id !== comicId);
    return true;
  });
}

async function putCover(name, blob) {
  const response = await graph(`${itemPath(state.root.id, `.digitalshelf/capas/${name}`)}/content`, {
    method: "PUT",
    headers: { "Content-Type": "image/jpeg" },
    body: blob,
  });
  if (!response.ok) throw new Error("Não foi possível enviar a capa ao OneDrive.");
  return `capas/${name}`;
}

const safeName = (value, size = 64) => value.replace(/[^\w-]/g, "").slice(0, size);

export async function uploadCover(comicId, blob) {
  const cover = await putCover(`${safeName(comicId)}-${Date.now().toString(36)}.jpg`, blob);

  return updateShelf((shelf) => {
    const comic = shelf.comics.find((item) => item.id === comicId);
    if (!comic) throw new Error("Obra não encontrada.");
    comic.cover = cover;
    comic.updatedAt = Date.now();
    return comic;
  });
}

export async function uploadItemCover(comicId, itemId, blob) {
  const cover = blob
    ? await putCover(`${safeName(comicId, 12)}-${safeName(itemId, 12)}-${Date.now().toString(36)}.jpg`, blob)
    : null;

  return updateShelf((shelf) => {
    const comic = shelf.comics.find((entry) => entry.id === comicId);
    const item = comic?.items.find((entry) => entry.id === itemId);
    if (!item) throw new Error("Volume não encontrado.");
    item.cover = cover;
    comic.updatedAt = Date.now();
    return comic;
  });
}

export async function readShelfIfChanged(knownTag) {
  const root = state.root;
  if (!root) throw new Error("Escolha a pasta das obras no OneDrive.");

  if (knownTag) {
    try {
      const meta = await graphJson(`${itemPath(root.id, ".digitalshelf/estante.json")}?$select=id,eTag`);
      if (meta.eTag === knownTag) return { shelf: null, eTag: knownTag };
    } catch (error) {
      if (error.status !== 404) throw error;
    }
  }

  const { shelf, eTag } = await readShelfWithTag(root.id);
  if (shelf?.libraryId) {
    if (root.libraryId !== shelf.libraryId) setState({ root: { ...root, libraryId: shelf.libraryId } });
    return { shelf, eTag };
  }
  return { shelf: await readShelf(), eTag: null };
}

export async function fetchShelfCover(cover) {
  const response = await graph(`${itemPath(state.root.id, `.digitalshelf/${cover}`)}/content`);
  if (!response.ok) throw new Error("Capa indisponível.");
  return response.blob();
}

export async function chooseRoot(folder, pathLabel) {
  setState({ root: { id: folder.id, name: folder.name, path: pathLabel || folder.name } });
}
