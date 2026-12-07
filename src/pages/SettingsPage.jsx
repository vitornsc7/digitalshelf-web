import { useEffect, useState } from "react";
import {
  PiAndroidLogo,
  PiCaretRight,
  PiCheckBold,
  PiCloud,
  PiCopy,
  PiDownloadSimple,
  PiFolder,
  PiFolderOpen,
  PiGearSix,
  PiKey,
  PiPalette,
  PiSignIn,
  PiSignOut,
} from "react-icons/pi";
import { PageHeader, SectionTitle } from "../components/layout";
import { Button, Segmented, Spinner } from "../components/ui";
import {
  chooseRoot,
  isConnected,
  listFolders,
  logout,
  redirectUri,
  setClientId,
  startLogin,
  useOneDrive,
} from "../lib/onedrive";
import { updateSettings, useSettings } from "../lib/settings";
import { clearShelf, refreshShelf } from "../lib/store";
import { formatSize } from "../lib/text";
import { THEME_OPTIONS } from "../lib/theme";

const INPUT =
  "w-full min-w-0 rounded border border-olive-800 bg-olive-900/70 px-3 py-2 font-mono text-sm text-olive-200 outline-none transition-colors placeholder:text-olive-600 focus:border-olive-400";
const BOX = "rounded-lg border border-olive-800 bg-olive-900/40 p-4";
const LINK = "text-olive-300 underline decoration-olive-600 underline-offset-2 hover:text-white";

function CopyField({ value }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1 select-all break-all rounded border border-olive-800 bg-olive-900/70 px-3 py-2 font-mono text-sm text-olive-300">
        {value}
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label="Copiar"
        className="rounded p-2 text-olive-500 transition-colors hover:bg-olive-900/70 hover:text-white"
      >
        {copied ? <PiCheckBold className="text-lg text-olive-300" /> : <PiCopy className="text-lg" />}
      </button>
    </div>
  );
}

function AzureSection({ onError }) {
  const { clientId, account } = useOneDrive();
  const connected = isConnected();
  const [value, setValue] = useState(clientId || "");
  const [busy, setBusy] = useState(false);

  const dirty = value.trim() !== (clientId || "");
  const valid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.trim());

  async function connect() {
    setBusy(true);
    try {
      if (dirty) setClientId(value);
      await startLogin();
    } catch (error) {
      onError(error.message);
      setBusy(false);
    }
  }

  return (
    <div className="border-b border-olive-800 pb-8">
      <SectionTitle icon={PiKey}>Conta Microsoft</SectionTitle>

      <div className={`${BOX} mb-5 text-sm text-olive-500`}>
        <p className="mb-2 text-olive-300">Como configurar o app no Azure</p>
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>
            Em{" "}
            <a className={LINK} href="https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade" target="_blank" rel="noreferrer">
              Registros de aplicativo
            </a>
            , crie um registro (ou use o mesmo do app Android) que aceite contas pessoais da Microsoft.
          </li>
          <li>
            Em Autenticação, adicione a plataforma <span className="text-olive-300">Aplicativo de página única (SPA)</span> com
            este endereço de redirecionamento:
          </li>
        </ol>
        <div className="mt-3 mb-3">
          <CopyField value={redirectUri()} />
        </div>
        <ol start={3} className="list-decimal space-y-1.5 pl-5">
          <li>Copie o “ID do aplicativo (cliente)” da visão geral e cole abaixo.</li>
        </ol>
      </div>

      <label className="mb-1 block text-xs text-olive-500">ID do aplicativo (cliente)</label>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="00000000-0000-0000-0000-000000000000"
          spellCheck={false}
          className={`${INPUT} flex-1 basis-72`}
        />
        {(dirty || !connected) && (
          <Button onClick={connect} disabled={!valid} loading={busy}>
            {!busy && <PiSignIn className="text-lg" />}
            {account && !dirty ? "Entrar de novo" : "Conectar"}
          </Button>
        )}
      </div>

      {account && (
        <div className="flex items-center gap-3">
          <span className={`h-2 w-2 shrink-0 rounded-full ${connected ? "bg-olive-400" : "bg-red-400"}`} />
          <div className="min-w-0 flex-1 text-sm">
            <span className="text-olive-200">{account.name || account.email}</span>
            {account.name && account.email && <span className="ml-2 text-olive-500">{account.email}</span>}
            {!connected && <span className="ml-2 text-red-400">sessão expirada</span>}
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              logout();
              clearShelf();
            }}
          >
            <PiSignOut className="text-lg" /> Sair
          </Button>
        </div>
      )}
    </div>
  );
}

function FolderPicker({ onPick, onCancel }) {
  const [trail, setTrail] = useState([{ id: null, name: "OneDrive" }]);
  const [folders, setFolders] = useState(null);
  const [error, setError] = useState("");
  const current = trail[trail.length - 1];

  useEffect(() => {
    let cancelled = false;
    listFolders(current.id).then(
      (items) => !cancelled && setFolders(items),
      (listError) => !cancelled && setError(listError.message),
    );
    return () => {
      cancelled = true;
    };
  }, [current.id]);

  const open = (next) => {
    setFolders(null);
    setError("");
    setTrail(next);
  };

  return (
    <div className={BOX}>
      <div className="mb-3 flex flex-wrap items-center gap-1 text-sm">
        {trail.map((folder, index) => (
          <span key={folder.id || "root"} className="flex items-center gap-1">
            {index > 0 && <PiCaretRight className="text-xs text-olive-600" />}
            <button
              type="button"
              onClick={() => index < trail.length - 1 && open(trail.slice(0, index + 1))}
              className={index === trail.length - 1 ? "text-olive-200" : "text-olive-500 hover:text-white"}
            >
              {folder.name}
            </button>
          </span>
        ))}
      </div>

      <div className="mb-4 max-h-72 overflow-y-auto rounded border border-olive-800">
        {error ? (
          <p className="p-4 text-sm text-red-400">{error}</p>
        ) : !folders ? (
          <div className="flex justify-center p-6 text-olive-500">
            <Spinner className="text-xl" />
          </div>
        ) : folders.length === 0 ? (
          <p className="p-4 text-sm text-olive-500">Nenhuma subpasta.</p>
        ) : (
          folders.map((folder) => (
            <button
              key={folder.id}
              type="button"
              onClick={() => open([...trail, folder])}
              className="flex w-full items-center gap-3 border-b border-olive-800/60 px-3 py-2 text-left text-sm text-olive-300 transition-colors last:border-b-0 hover:bg-olive-900/70 hover:text-white"
            >
              <PiFolder className="shrink-0 text-lg text-olive-500" />
              <span className="min-w-0 flex-1 truncate">{folder.name}</span>
              <PiCaretRight className="shrink-0 text-xs text-olive-600" />
            </button>
          ))
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          disabled={!current.id}
          onClick={() => onPick(current, trail.slice(1).map((folder) => folder.name).join("/"))}
        >
          <PiCheckBold /> Usar “{current.name}”
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}

function FolderSection() {
  const { root } = useOneDrive();
  const connected = isConnected();
  const [picking, setPicking] = useState(false);

  async function pick(folder, path) {
    setPicking(false);
    if (folder.id === root?.id) return;
    clearShelf();
    await chooseRoot(folder, path);
    refreshShelf();
  }

  return (
    <div className="border-b border-olive-800 pb-8">
      <SectionTitle icon={PiCloud}>Pasta das obras</SectionTitle>
      <p className="mb-4 text-sm text-olive-500">
        A mesma pasta usada no app Android. A estante fica dentro dela, em .digitalshelf/estante.json, e é
        criada se ainda não existir.
      </p>

      {!connected ? (
        <p className="text-sm text-olive-500">Conecte a conta Microsoft para escolher a pasta.</p>
      ) : picking ? (
        <FolderPicker onPick={pick} onCancel={() => setPicking(false)} />
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {root && (
            <div className="flex min-w-0 flex-1 basis-64 items-center gap-2 rounded border border-olive-800 bg-olive-900/70 px-3 py-2 text-sm text-olive-300">
              <PiFolderOpen className="shrink-0 text-lg text-olive-500" />
              <span className="truncate">{root.path || root.name}</span>
            </div>
          )}
          <Button variant={root ? "secondary" : "primary"} onClick={() => setPicking(true)}>
            <PiFolder className="text-lg" /> {root ? "Trocar pasta" : "Escolher pasta"}
          </Button>
        </div>
      )}
    </div>
  );
}

function AndroidSection() {
  const [apk, setApk] = useState(undefined);

  useEffect(() => {
    let cancelled = false;
    fetch("./apk.json", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((info) => !cancelled && setApk(info));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="border-b border-olive-800 pb-8">
      <SectionTitle icon={PiAndroidLogo}>App Android</SectionTitle>
      <p className="mb-4 text-sm text-olive-500">
        Leitor completo para celular e tablet, com a mesma estante. Abra esta página no Android, baixe o
        APK e permita a instalação pelo navegador quando o sistema pedir.
      </p>

      {apk === undefined ? (
        <Spinner className="text-lg text-olive-500" />
      ) : apk ? (
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="./DigitalShelf.apk"
            download="DigitalShelf.apk"
            className="inline-flex items-center justify-center gap-2 rounded bg-primary px-3 py-2 text-sm font-medium text-snow transition-colors hover:bg-primary-hover"
          >
            <PiDownloadSimple className="text-lg" /> Baixar o app
          </a>
          <span className="text-xs text-olive-500">
            {[apk.version && `Versão ${apk.version}`, apk.size && formatSize(apk.size), apk.builtAt && new Date(apk.builtAt).toLocaleDateString("pt-BR")]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </div>
      ) : (
        <p className="text-sm text-olive-500">O APK ainda não foi publicado nesta página.</p>
      )}
    </div>
  );
}

function AppearanceSection() {
  const settings = useSettings();

  return (
    <div className="pb-8">
      <SectionTitle icon={PiPalette}>Aparência</SectionTitle>
      <p className="mb-4 text-sm text-olive-500">Automático acompanha o tema do sistema.</p>
      <div className="max-w-md">
        <Segmented
          value={settings.appearance.theme}
          options={THEME_OPTIONS}
          onChange={(theme) => updateSettings("appearance", { theme })}
        />
      </div>
    </div>
  );
}

export default function SettingsPage({ onError }) {
  return (
    <>
      <PageHeader
        icon={PiGearSix}
        title="Ajustes"
        description="Conta Microsoft, pasta das obras no OneDrive, app Android e aparência. Tudo fica salvo neste navegador."
      />
      <section className="flex flex-col gap-8">
        <AzureSection onError={onError} />
        <FolderSection />
        <AndroidSection />
        <AppearanceSection />
      </section>
      <p className="mt-4 text-center text-xs text-olive-600">DigitalShelf Web {__APP_VERSION__}</p>
    </>
  );
}
