import { useEffect, useState, useSyncExternalStore } from "react";
import { PiArrowClockwise, PiBooks, PiChartBar, PiCloudSlash, PiGearSix, PiInfo, PiX } from "react-icons/pi";
import FastScroller from "./components/FastScroller";
import Logo from "./components/Logo";
import PageLoader from "./components/PageLoader";
import { Spinner } from "./components/ui";
import {
  checkSession,
  completeLogin,
  isConnected,
  renewSession,
  resumeSession,
  sessionExpiresIn,
  startLogin,
  useOneDrive,
} from "./lib/onedrive";
import { refreshShelf, useShelf } from "./lib/store";
import SettingsPage from "./pages/SettingsPage";
import ShelfPage from "./pages/ShelfPage";
import StatsPage from "./pages/StatsPage";

const TABS = [
  ["estante", "Estante", PiBooks],
  ["estatisticas", "Estatísticas", PiChartBar],
  ["ajustes", "Ajustes", PiGearSix],
];

const pathFor = (id) => (id === "estante" ? "/" : `/${id}`);

const legacyTab = window.location.hash.replace(/^#\/?/, "");
if (legacyTab && TABS.some(([id]) => id === legacyTab)) {
  window.history.replaceState(null, "", `${pathFor(legacyTab)}${window.location.search}`);
}

const tabFromPath = () => {
  const id = window.location.pathname.replace(/^\/+|\/+$/g, "");
  return TABS.some(([tab]) => tab === id) ? id : "estante";
};

const SHELF_MAX_AGE = 60_000;
const RENEW_AWAY_MS = 5 * 60 * 1000;
const MAX_TIMER_MS = 2 ** 31 - 1;

function subscribeLocation(listener) {
  window.addEventListener("popstate", listener);
  return () => window.removeEventListener("popstate", listener);
}

function useTab() {
  const tab = useSyncExternalStore(subscribeLocation, tabFromPath);

  const go = (id) => {
    if (id !== tab) {
      window.history.pushState(null, "", pathFor(id));
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
    window.scrollTo(0, 0);
  };

  return [tab, go];
}

function Navbar({ tab, onTab, loading, onRefresh }) {
  return (
    <nav className="sticky top-0 z-30 border-b border-olive-900 bg-base-950/80 pt-safe backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <button type="button" onClick={() => onTab("estante")} className="shrink-0 outline-none">
          <Logo minimal />
        </button>
        <div className="flex items-center gap-6">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onTab(id)}
              className={`hidden rounded-sm text-sm outline-none transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300 md:block ${tab === id ? "text-white" : "text-olive-500"}`}
            >
              {label}
            </button>
          ))}
          {onRefresh && (
            <button
              type="button"
              aria-label="Atualizar a estante"
              onClick={onRefresh}
              disabled={loading}
              className="-mr-2.5 flex size-11 shrink-0 items-center justify-center rounded-full text-xl leading-none text-olive-400 outline-none transition-colors active:bg-base-750 disabled:pointer-events-none md:-mr-2 md:size-9 md:text-lg md:text-olive-500 md:hover:bg-olive-900/60 md:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300"
            >
              {loading ? <Spinner /> : <PiArrowClockwise />}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

function TabBar({ tab, onTab }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-olive-900 bg-base-950/90 pb-safe backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-2xl">
        {TABS.map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => onTab(id)}
            aria-current={tab === id ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] transition-colors ${tab === id ? "text-olive-100" : "text-olive-600"}`}
          >
            <Icon className="h-6 w-6" />
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}

function Banner({ children, onClose, action }) {
  return (
    <div className="mb-8 flex items-start gap-3 border-l-2 border-olive-600 py-1 pl-4 text-sm text-olive-300 animate-fade-in">
      <PiInfo className="mt-0.5 shrink-0 text-lg text-olive-500" />
      <div className="min-w-0 flex-1">{children}</div>
      {action}
      {onClose && (
        <button type="button" aria-label="Fechar" onClick={onClose} className="shrink-0 text-olive-500 hover:text-olive-100">
          <PiX />
        </button>
      )}
    </div>
  );
}

const PANEL_ENTER = "animate-[tile-in_500ms_cubic-bezier(0.2,0,0,1)_backwards] motion-reduce:animate-none";

function ReconnectPanel({ onReconnect, delayed }) {
  return (
    <div
      className={`mx-auto flex max-w-sm flex-col items-center py-20 text-center ${PANEL_ENTER}`}
      style={delayed ? { animationDelay: "350ms" } : undefined}
    >
      <PiCloudSlash className="mb-5 text-4xl text-olive-500" />
      <h2 className="mb-2 text-xl font-light tracking-tight text-olive-50">A conexão com o OneDrive expirou</h2>
      <p className="mb-7 text-sm text-olive-500">
        Por segurança, a Microsoft encerra o acesso do site de tempos em tempos. Reconecte para ver e salvar a estante.
      </p>
      <button
        type="button"
        onClick={onReconnect}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-olive-100 px-5 text-sm text-base-950 outline-none transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300 desktop:h-8 desktop:px-4"
      >
        <PiArrowClockwise className="text-base" /> Reconectar
      </button>
    </div>
  );
}

function SessionGate({ expired, onReconnect, children }) {
  const [expiredAtStart] = useState(expired);

  if (!expired) return children;
  if (expiredAtStart) return <ReconnectPanel onReconnect={onReconnect} />;

  return (
    <div className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 max-h-[80vh] overflow-hidden animate-[session-out_600ms_cubic-bezier(0.4,0,0.2,1)_forwards] motion-reduce:animate-none motion-reduce:opacity-0"
      >
        {children}
      </div>
      <ReconnectPanel onReconnect={onReconnect} delayed />
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useTab();
  const [booting, setBooting] = useState(true);
  const [error, setError] = useState("");
  const { root, account } = useOneDrive();
  const { loading, error: shelfError } = useShelf();
  const connected = isConnected();
  const ready = connected && Boolean(root);

  useEffect(() => {
    let active = true;
    let hiddenAt = 0;
    completeLogin()
      .catch((loginError) => active && setError(loginError.message))
      .then(() => {
        if (!active) return;
        checkSession();
        if (resumeSession() || renewSession()) return;
        setBooting(false);
        refreshShelf();
      });
    const onVisible = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        return;
      }
      checkSession();
      if (hiddenAt && Date.now() - hiddenAt > RENEW_AWAY_MS && renewSession()) return;
      refreshShelf({ maxAge: SHELF_MAX_AGE });
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  useEffect(() => {
    if (!connected) return undefined;
    const wait = sessionExpiresIn();
    if (!Number.isFinite(wait)) return undefined;
    const timer = setTimeout(checkSession, Math.min(Math.max(wait, 0), MAX_TIMER_MS));
    return () => clearTimeout(timer);
  }, [connected]);

  if (booting) return <PageLoader />;

  const expired = Boolean(account && !connected);
  const reconnect = () => startLogin().catch((loginError) => setError(loginError.message));

  return (
    <>
      <Navbar tab={tab} onTab={setTab} loading={loading} onRefresh={ready ? () => refreshShelf() : null} />

      <main className="mx-auto max-w-5xl px-4 pt-6 pb-[calc(var(--safe-bottom)+6rem)] sm:px-6 md:py-10">
        {error && <Banner onClose={() => setError("")}>{error}</Banner>}
        {!error && shelfError && ready && <Banner>{shelfError}</Banner>}

        {tab === "ajustes" ? (
          <SettingsPage onError={setError} />
        ) : (
          <SessionGate expired={expired} onReconnect={reconnect}>
            {tab === "estante" ? (
              <ShelfPage ready={ready} onSetup={() => setTab("ajustes")} />
            ) : (
              <StatsPage onSetup={() => setTab("ajustes")} />
            )}
          </SessionGate>
        )}
      </main>

      <TabBar tab={tab} onTab={setTab} />
      <FastScroller />
    </>
  );
}
