import { useEffect, useState } from "react";
import {
  PiAndroidLogo,
  PiCaretRight,
  PiCheckBold,
  PiFolder,
  PiFolderOpen,
  PiSignIn,
  PiSignOut,
  PiWindowsLogo,
} from "react-icons/pi";
import { PageHeader, SectionTitle } from "../components/layout";
import DownloadButton from "../components/DownloadButton";
import { Button, Segmented, Spinner } from "../components/ui";
import {
  chooseRoot,
  isConnected,
  listFolders,
  logout,
  startLogin,
  useOneDrive,
} from "../lib/onedrive";
import { updateSettings, useSettings } from "../lib/settings";
import { clearShelf, refreshShelf } from "../lib/store";
import { THEME_OPTIONS } from "../lib/theme";
import { DOWNLOADS, downloadDetails, useDownloadInfo } from "../lib/downloads";

const BOX = "rounded-lg bg-olive-900/40 p-4";
const LINK = "text-olive-300 underline decoration-olive-600 underline-offset-2 hover:text-white";

function AccountSection({ onError }) {
  const { account } = useOneDrive();
  const connected = isConnected();
  const [busy, setBusy] = useState(false);

  async function connect() {
    setBusy(true);
    try {
      await startLogin();
    } catch (error) {
      onError(error.message);
      setBusy(false);
    }
  }

  return (
    <div>
      <SectionTitle>Conta Microsoft</SectionTitle>

      {account ? (
        <div className="flex flex-wrap items-center gap-3">
          <span className={`h-2 w-2 shrink-0 rounded-full ${connected ? "bg-olive-300" : "bg-olive-700"}`} />
          <div className="min-w-0 flex-1 text-sm">
            <div className="truncate text-olive-200">{account.name || account.email}</div>
            {account.name && account.email && <div className="truncate text-olive-500">{account.email}</div>}
            {!connected && <div className="text-olive-500">conexão expirada, entre de novo</div>}
          </div>
          {!connected && (
            <Button onClick={connect} loading={busy}>
              {!busy && <PiSignIn className="text-lg" />}
              Entrar de novo
            </Button>
          )}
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
      ) : (
        <>
          <p className="mb-4 max-w-2xl text-sm text-olive-600">
            Entre com a sua conta Microsoft para ler e salvar a estante no seu OneDrive. Nada passa por
            servidores do DigitalShelf.{" "}
            <a href="/privacidade" className={LINK}>
              Política de privacidade
            </a>
          </p>
          <Button onClick={connect} loading={busy}>
            {!busy && <PiSignIn className="text-lg" />}
            Entrar com a conta Microsoft
          </Button>
        </>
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

      <div className="mb-4 max-h-72 overflow-y-auto">
        {error ? (
          <p className="p-4 text-sm text-olive-300">{error}</p>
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
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-olive-300 transition-colors hover:bg-olive-900/60 hover:text-white active:bg-olive-900/60"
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
    <div>
      <SectionTitle>Pasta das obras</SectionTitle>
      <p className="mb-4 max-w-2xl text-sm text-olive-600">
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
            <div className="flex min-w-0 flex-1 basis-64 items-center gap-2 border-b border-olive-900 py-2 text-sm text-olive-200">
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

const APPS = {
  android: {
    icon: PiAndroidLogo,
    title: "Android",
    description: "Organize sua estante e leia seus arquivos no leitor do App. Para celular e tablet.",
    unavailable: "Ainda não publicado.",
  },
  pc: {
    icon: PiWindowsLogo,
    title: "Windows",
    description:
      "Organize sua estante pelo App de computador. Não há integração direta com o OneDrive, mas com suporte a pastas sincronizadas no próprio dispositivo é possível continuar utilizando.",
    unavailable: "Ainda não publicado.",
  },
};

function AppCard({ kind }) {
  const info = useDownloadInfo(kind);
  const app = APPS[kind];
  const Icon = app.icon;

  return (
    <div className="flex flex-col rounded-xl">
      <div className="mb-3 flex items-center gap-3">
        <Icon className="text-2xl text-olive-400" />
        <h3 className="text-base text-olive-100">{app.title}</h3>
      </div>
      <p className="mb-6 flex-1 text-sm text-olive-500">{app.description}</p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <DownloadButton kind={kind} info={info} />
        <span className="text-sm text-olive-600">{info ? downloadDetails(info) : info === null ? app.unavailable : ""}</span>
      </div>
      <a
        href={DOWNLOADS[kind].page}
        className="mt-4 inline-flex items-center gap-1 self-start text-sm text-olive-500 transition-colors hover:text-olive-100"
      >
        {window.location.host}
        {DOWNLOADS[kind].page}
        <PiCaretRight className="text-xs" />
      </a>
    </div>
  );
}

function AppsSection() {
  return (
    <div>
      <SectionTitle>Apps</SectionTitle>
      <div className="grid gap-6 mt-4 desktop:grid-cols-2">
        <AppCard kind="android" />
        <AppCard kind="pc" />
      </div>
    </div>
  );
}

function AppearanceSection() {
  const settings = useSettings();

  return (
    <div>
      <SectionTitle>Aparência</SectionTitle>
      <p className="mb-4 text-sm text-olive-600">Automático acompanha o tema do sistema.</p>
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
      <PageHeader title="Ajustes" />
      <section className="flex flex-col gap-12 desktop:gap-14">
        <AccountSection onError={onError} />
        <FolderSection />
        <AppsSection />
        <AppearanceSection />
      </section>
      <p className="mt-16 text-center text-xs text-olive-700">
        DigitalShelf Web {__APP_VERSION__} ·{" "}
        <a href="/privacidade" className="underline decoration-olive-700 underline-offset-2 hover:text-white">
          Política de privacidade
        </a>
      </p>
    </>
  );
}
