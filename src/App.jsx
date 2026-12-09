import { useEffect, useState, useSyncExternalStore } from "react";
import { PiArrowClockwise, PiBooks, PiChartBar, PiGearSix, PiWarningCircle, PiX } from "react-icons/pi";
import FastScroller from "./components/FastScroller";
import Logo from "./components/Logo";
import PageLoader from "./components/PageLoader";
import { Spinner } from "./components/ui";
import { completeLogin, isConnected, resumeSession, startLogin, useOneDrive } from "./lib/onedrive";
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
    <div className="mb-8 flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
      <PiWarningCircle className="mt-0.5 shrink-0 text-lg" />
      <div className="min-w-0 flex-1">{children}</div>
      {action}
      {onClose && (
        <button type="button" aria-label="Fechar" onClick={onClose} className="shrink-0 text-red-300/70 hover:text-red-200">
          <PiX />
        </button>
      )}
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
    completeLogin()
      .catch((loginError) => active && setError(loginError.message))
      .then(() => {
        if (!active || resumeSession()) return;
        setBooting(false);
        refreshShelf();
      });
    const onVisible = () => {
      if (document.visibilityState === "visible") refreshShelf({ maxAge: SHELF_MAX_AGE });
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  if (booting) return <PageLoader />;

  const expired = account && !connected;

  return (
    <>
      <Navbar tab={tab} onTab={setTab} loading={loading} onRefresh={ready ? () => refreshShelf() : null} />

      <main className="mx-auto max-w-5xl px-4 pt-6 pb-[calc(var(--safe-bottom)+6rem)] sm:px-6 md:py-10">
        {expired && (
          <Banner
            action={
              <button
                type="button"
                onClick={() => startLogin().catch((loginError) => setError(loginError.message))}
                className="shrink-0 font-semibold text-red-200 underline underline-offset-2 hover:text-white"
              >
                Entrar de novo
              </button>
            }
          >
            A sessão da Microsoft expirou. Entre de novo para salvar mudanças e ver a estante atualizada.
          </Banner>
        )}
        {error && <Banner onClose={() => setError("")}>{error}</Banner>}
        {!error && shelfError && ready && <Banner>{shelfError}</Banner>}

        {tab === "estante" ? (
          <ShelfPage ready={ready} onSetup={() => setTab("ajustes")} />
        ) : tab === "estatisticas" ? (
          <StatsPage onSetup={() => setTab("ajustes")} />
        ) : (
          <SettingsPage onError={setError} />
        )}
      </main>

      <TabBar tab={tab} onTab={setTab} />
      <FastScroller />
    </>
  );
}
