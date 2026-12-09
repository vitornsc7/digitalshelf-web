import { PiAndroidLogo, PiWindowsLogo } from "react-icons/pi";
import DownloadButton from "../components/DownloadButton";
import Logo from "../components/Logo";
import { DOWNLOADS, downloadDetails, useDownloadInfo } from "../lib/downloads";

const PLATFORMS = {
  android: {
    icon: PiAndroidLogo,
    title: "DigitalShelf para Android",
    description: "Leitor de livros e mangás para celular e tablet, com a estante sincronizada pelo OneDrive.",
    unavailable: "O app para Android ainda não está disponível para download.",
    steps: [
      "Toque em Baixar o app e aguarde o download terminar.",
      "Abra o arquivo DigitalShelf.apk pela notificação ou em Downloads.",
      "Se o Android pedir, permita instalar apps deste navegador e confirme a instalação.",
    ],
    other: { kind: "pc", label: "Usa Windows? Baixar para o computador" },
  },
  pc: {
    icon: PiWindowsLogo,
    title: "DigitalShelf para Windows",
    description: "A estante e o leitor no computador, usando a pasta dos seus livros e mangás. Um arquivo só, sem instalação.",
    unavailable: "O app para Windows ainda não está disponível para download.",
    steps: [
      "Clique em Baixar o app e aguarde o download terminar.",
      "Abra o DigitalShelf.exe. Não precisa instalar: o app abre direto.",
      "Se o Windows mostrar “O Windows protegeu o computador”, clique em Mais informações e depois em Executar assim mesmo.",
      "Na primeira vez, escolha a pasta onde ficam seus livros e mangás.",
    ],
    other: { kind: "android", label: "Tem Android? Baixar para o celular" },
  },
};

const LINK = "underline decoration-olive-700 underline-offset-2 transition-colors hover:text-olive-100";

export default function DownloadPage({ platform = "android" }) {
  const info = useDownloadInfo(platform);
  const page = PLATFORMS[platform];
  const Icon = page.icon;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 py-12 text-center">
      <a href="/" className="mb-14">
        <Logo minimal />
      </a>

      <Icon className="mb-5 text-4xl text-olive-500" />
      <h1 className="mb-3 text-2xl font-light tracking-tight text-olive-50">{page.title}</h1>
      <p className="mb-8 text-sm text-olive-500">{page.description}</p>

      <DownloadButton kind={platform} info={info} />
      <p className="mt-3 mb-12 min-h-5 text-sm text-olive-600">
        {info ? downloadDetails(info) : info === null ? page.unavailable : ""}
      </p>

      <ol className="w-full space-y-4 text-left text-sm text-olive-400">
        {page.steps.map((step, index) => (
          <li key={step} className="flex gap-4">
            <span className="w-4 shrink-0 text-right tabular-nums text-olive-600">{index + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <div className="mt-14 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-olive-500">
        <a href={DOWNLOADS[page.other.kind].page} className={LINK}>
          {page.other.label}
        </a>
        <a href="/" className={LINK}>
          Abrir a estante no navegador
        </a>
        <a href="/privacidade" className={LINK}>
          Política de privacidade
        </a>
      </div>
    </main>
  );
}
