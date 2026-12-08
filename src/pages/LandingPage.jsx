import {
  PiAndroidLogoBold,
  PiArrowRightBold,
  PiBookOpenText,
  PiBooks,
  PiChartBar,
  PiCheckCircleFill,
  PiCloud,
  PiDesktop,
  PiDeviceMobile,
  PiGlobe,
  PiShieldCheck,
} from "react-icons/pi";
import BookCover from "../components/BookCover";
import Logo from "../components/Logo";
import ComicBadges from "../components/shelf/ComicBadges";
import StatsView from "../components/StatsView";
import { SAMPLE_COMICS } from "../lib/sampleShelf";
import { comicSubtitle, isComicRead } from "../lib/shelf";

const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-snow transition-colors hover:bg-primary-hover";
const SECONDARY =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-olive-700 px-5 py-3 text-sm font-semibold text-olive-200 transition-colors hover:border-olive-500 hover:text-white";
const CARD = "rounded-xl border border-olive-800 bg-olive-900/40 p-5";
const EYEBROW = "mb-3 text-xs font-bold uppercase tracking-widest text-olive-500";

const USES = [
  {
    icon: PiBooks,
    title: "Quem coleciona",
    text: "Marque os volumes que já leu e os que tem na estante física. Na hora de comprar, você sabe exatamente o que falta.",
    example: "Lâminas de Cinza · 18 de 30 lidos · faltam 4 volumes na estante",
  },
  {
    icon: PiBookOpenText,
    title: "Quem lê no digital",
    text: "Leia PDF, EPUB, MOBI e quadrinhos em CBZ, CBR e CB7 no celular ou tablet, com o progresso e o tempo de leitura salvos.",
    example: "Crônicas do Farol · vol. 12 · leitura da direita para a esquerda",
  },
  {
    icon: PiChartBar,
    title: "Quem gosta de números",
    text: "Veja obras e volumes lidos, páginas, a média das notas, os autores e as editoras que mais aparecem na sua estante.",
    example: "12.948 páginas lidas · nota média 4,0 · 3 favoritas",
  },
];

const PLATFORMS = [
  {
    icon: PiGlobe,
    title: "Site",
    text: "Veja e edite a estante e as estatísticas em qualquer navegador, no computador ou no celular. Não precisa instalar nada.",
    href: "/",
    action: "Abrir no navegador",
  },
  {
    icon: PiDeviceMobile,
    title: "App Android",
    text: "O leitor completo: abre os arquivos do OneDrive, guarda no aparelho para ler sem internet e mostra a mesma estante.",
    href: "/download",
    action: "Baixar o app",
  },
  {
    icon: PiDesktop,
    title: "Programa para Windows",
    text: "Organiza a estante a partir das pastas do computador e instala o app no celular pela rede de casa.",
  },
];

const STEPS = [
  {
    title: "Coloque as obras numa pasta do OneDrive",
    text: "Cada arquivo vira um volume. Uma pasta só de imagens também vira um volume.",
  },
  {
    title: "Entre com a sua conta Microsoft",
    text: "No site ou no app, escolha a pasta. A estante é criada dentro dela, em .digitalshelf.",
  },
  {
    title: "Use em qualquer lugar",
    text: "O que você marca no celular aparece no site, e o contrário também. Tudo fica no seu OneDrive.",
  },
];

const FORMATS = ["PDF", "EPUB", "MOBI", "AZW3", "CBZ", "CBR", "CB7", "ZIP", "RAR", "7Z", "Pastas de imagens"];

const TREE = `OneDrive/
└── Mangás/
    ├── Crônicas do Farol/
    │   ├── Volume 01.cbz
    │   ├── Volume 02.cbz
    │   └── Volume 03/
    │       ├── 001.jpg
    │       └── 002.jpg
    ├── Jardim de Papel.epub
    └── .digitalshelf/
        ├── estante.json
        └── capas/`;

function SectionHeading({ eyebrow, title, children }) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className={EYEBROW}>{eyebrow}</p>
      <h2 className="mb-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h2>
      {children && <p className="text-sm leading-relaxed text-olive-400 sm:text-base">{children}</p>}
    </div>
  );
}

function ShelfPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border border-olive-800 bg-base-900/80 shadow-2xl shadow-black/30">
      <div className="flex items-center gap-2 border-b border-olive-800 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-olive-700" />
        <span className="h-2.5 w-2.5 rounded-full bg-olive-700" />
        <span className="h-2.5 w-2.5 rounded-full bg-olive-700" />
        <span className="ml-3 truncate text-xs text-olive-500">www.digitalshelf.app.br</span>
      </div>
      <div className="grid grid-cols-3 gap-x-3 gap-y-4 p-4 sm:grid-cols-6 sm:p-5">
        {SAMPLE_COMICS.slice(0, 6).map((comic, index) => (
          <div key={comic.id} className={`min-w-0 ${index >= 3 ? "hidden sm:block" : ""}`}>
            <BookCover title={comic.title} finished={isComicRead(comic)} badge={<ComicBadges comic={comic} />} />
            <div className="mt-2 truncate text-xs text-olive-200">{comic.title}</div>
            <div className="truncate text-[11px] text-olive-500">{comicSubtitle(comic)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="overflow-x-hidden">
      <header className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 pt-safe sm:px-6">
        <Logo />
        <a href="/" className="text-sm font-semibold text-olive-300 transition-colors hover:text-white">
          Entrar
        </a>
      </header>

      <main>
        <section className="mx-auto max-w-5xl px-5 pt-12 pb-16 sm:px-6 sm:pt-20">
          <div className="max-w-3xl">
            <p className={EYEBROW}>Estante digital · Leitor · Estatísticas</p>
            <h1 className="mb-5 text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">
              Seus livros, mangás e quadrinhos numa estante só.
            </h1>
            <p className="mb-8 max-w-2xl text-base leading-relaxed text-olive-400 sm:text-lg">
              O DigitalShelf organiza o que você lê e o que você tem. Os arquivos e a estante ficam no seu OneDrive, e
              tudo aparece igual no site, no celular e no computador.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href="/" className={PRIMARY}>
                Abrir a estante <PiArrowRightBold />
              </a>
              <a href="/download" className={SECONDARY}>
                <PiAndroidLogoBold className="text-lg" /> Baixar o app Android
              </a>
            </div>
            <p className="mt-5 text-xs text-olive-500">Grátis · sem cadastro próprio · seus arquivos continuam com você</p>
          </div>

          <div className="mt-14">
            <ShelfPreview />
          </div>
        </section>

        <section className="border-t border-olive-800/70 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-5 sm:px-6">
            <SectionHeading eyebrow="Para que serve" title="Feito para quem lê muito e coleciona">
              Use para controlar uma coleção física, ler no digital ou as duas coisas ao mesmo tempo.
            </SectionHeading>
            <div className="grid gap-4 md:grid-cols-3">
              {USES.map(({ icon: Icon, title, text, example }) => (
                <div key={title} className={`${CARD} flex flex-col`}>
                  <Icon className="mb-4 text-2xl text-olive-400" />
                  <h3 className="mb-2 font-semibold text-white">{title}</h3>
                  <p className="mb-5 flex-1 text-sm leading-relaxed text-olive-400">{text}</p>
                  <p className="rounded-lg border border-olive-800 bg-base-900/60 px-3 py-2 text-xs text-olive-300">
                    {example}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-olive-800/70 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-5 sm:px-6">
            <SectionHeading eyebrow="Onde usar" title="Uma estante, três jeitos de abrir">
              A estante é um arquivo só. O site, o app e o programa leem e gravam no mesmo lugar.
            </SectionHeading>
            <div className="grid gap-4 md:grid-cols-3">
              {PLATFORMS.map(({ icon: Icon, title, text, href, action }) => (
                <div key={title} className={`${CARD} flex flex-col`}>
                  <Icon className="mb-4 text-2xl text-olive-400" />
                  <h3 className="mb-2 font-semibold text-white">{title}</h3>
                  <p className="flex-1 text-sm leading-relaxed text-olive-400">{text}</p>
                  {href && (
                    <a
                      href={href}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-olive-300 transition-colors hover:text-white"
                    >
                      {action} <PiArrowRightBold />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-olive-800/70 py-16 sm:py-20">
          <div className="mx-auto grid max-w-5xl gap-10 px-5 sm:px-6 md:grid-cols-2 md:items-center">
            <div>
              <SectionHeading eyebrow="Como funciona" title="Tudo no seu OneDrive">
                Não existe servidor do DigitalShelf. Você escolhe uma pasta, e ela guarda os livros, a estante e as capas.
              </SectionHeading>
              <ol className="space-y-5">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-olive-700 text-sm font-semibold text-olive-300">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="mb-1 font-semibold text-white">{step.title}</h3>
                      <p className="text-sm leading-relaxed text-olive-400">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="min-w-0">
              <div className="mb-3 flex items-center gap-2 text-xs text-olive-500">
                <PiCloud className="text-base" /> Exemplo de pasta no OneDrive
              </div>
              <pre className="overflow-x-auto rounded-xl border border-olive-800 bg-base-900/80 p-5 font-mono text-xs leading-relaxed text-olive-300 sm:text-sm">
                {TREE}
              </pre>
              <div className="mt-5 flex flex-wrap gap-2">
                {FORMATS.map((format) => (
                  <span key={format} className="rounded-full border border-olive-800 px-3 py-1 text-xs text-olive-400">
                    {format}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-olive-800/70 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-5 sm:px-6">
            <SectionHeading eyebrow="Estatísticas" title="Sua leitura em números">
              Exemplo com uma estante de 12 obras. As suas estatísticas aparecem assim, calculadas a partir do que você
              marca.
            </SectionHeading>
            <StatsView comics={SAMPLE_COMICS} />
          </div>
        </section>

        <section className="border-t border-olive-800/70 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-5 sm:px-6">
            <div className={`${CARD} flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-center`}>
              <PiShieldCheck className="shrink-0 text-4xl text-olive-400" />
              <div className="flex-1">
                <h2 className="mb-2 text-xl font-bold text-white">Seus dados ficam com você</h2>
                <ul className="space-y-1.5 text-sm text-olive-400">
                  {[
                    "Os arquivos e a estante ficam no seu OneDrive.",
                    "O login é feito direto com a Microsoft.",
                    "Sem anúncios, rastreadores ou ferramentas de análise.",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <PiCheckCircleFill className="mt-0.5 shrink-0 text-olive-400" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <a href="/privacidade" className={SECONDARY}>
                Política de privacidade
              </a>
            </div>
          </div>
        </section>

        <section className="border-t border-olive-800/70 py-16 text-center sm:py-24">
          <div className="mx-auto max-w-2xl px-5 sm:px-6">
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-white">Comece pela sua estante</h2>
            <p className="mb-8 text-olive-400">Entre com a conta Microsoft, escolha a pasta e pronto.</p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <a href="/" className={PRIMARY}>
                Abrir a estante <PiArrowRightBold />
              </a>
              <a href="/download" className={SECONDARY}>
                <PiAndroidLogoBold className="text-lg" /> Baixar o app Android
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-olive-800/70 py-8 pb-safe">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-5 text-xs text-olive-600 sm:flex-row sm:px-6">
          <span>DigitalShelf {__APP_VERSION__}</span>
          <div className="flex gap-4">
            <a href="/download" className="hover:text-white">
              Baixar o app
            </a>
            <a href="/privacidade" className="hover:text-white">
              Privacidade
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
