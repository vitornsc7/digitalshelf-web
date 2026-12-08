import { PiAndroidLogo, PiDownloadSimpleBold } from "react-icons/pi";
import Logo from "../components/Logo";
import { apkDetails, APK_URL, useApkInfo } from "../lib/apk";

const STEPS = [
  "Toque em Baixar o app e aguarde o download terminar.",
  "Abra o arquivo DigitalShelf.apk pela notificação ou em Downloads.",
  "Se o Android pedir, permita instalar apps deste navegador e confirme a instalação.",
];

export default function DownloadPage() {
  const apk = useApkInfo();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 py-12 text-center">
      <Logo className="mb-10 scale-125" />

      <PiAndroidLogo className="mb-4 h-14 w-14 text-olive-400" />
      <h1 className="mb-2 text-2xl font-bold text-white">DigitalShelf para Android</h1>
      <p className="mb-8 text-sm text-olive-500">
        Leitor de livros e mangás para celular e tablet, com a estante sincronizada pelo OneDrive.
      </p>

      {apk ? (
        <a
          href={APK_URL}
          download="DigitalShelf.apk"
          className="mb-3 flex w-full items-center justify-center gap-3 rounded-lg bg-primary px-6 py-4 text-base font-semibold text-snow transition-colors hover:bg-primary-hover"
        >
          <PiDownloadSimpleBold className="text-xl" /> Baixar o app
        </a>
      ) : (
        <span
          aria-disabled="true"
          className="pointer-events-none mb-3 flex w-full items-center justify-center gap-3 rounded-lg bg-primary px-6 py-4 text-base font-semibold text-snow opacity-40"
        >
          <PiDownloadSimpleBold className="text-xl" /> Baixar o app
        </span>
      )}
      <p className="mb-10 min-h-4 text-xs text-olive-500">
        {apk ? apkDetails(apk) : apk === null ? "O app ainda não está disponível para download." : ""}
      </p>

      <ol className="w-full space-y-3 text-left text-sm text-olive-400">
        {STEPS.map((step, index) => (
          <li key={step} className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-olive-700 text-xs text-olive-300">
              {index + 1}
            </span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>

      <div className="mt-12 flex gap-4 text-xs text-olive-500">
        <a href="/" className="underline decoration-olive-700 underline-offset-2 hover:text-white">
          Abrir a estante no navegador
        </a>
        <a href="/privacidade" className="underline decoration-olive-700 underline-offset-2 hover:text-white">
          Política de privacidade
        </a>
      </div>
    </main>
  );
}
