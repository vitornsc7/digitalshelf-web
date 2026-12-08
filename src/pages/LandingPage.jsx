import BookCover from "../components/BookCover";
import Logo from "../components/Logo";
import ComicBadges from "../components/shelf/ComicBadges";
import StatsView from "../components/StatsView";
import { SAMPLE_COMICS } from "../lib/sampleShelf";
import { comicSubtitle, isComicRead } from "../lib/shelf";

const LINK = "text-olive-300 underline decoration-olive-600 underline-offset-2 hover:text-white";

const TREE = `OneDrive/
└── Mangás/
    ├── Crônicas do Farol/
    │   ├── Volume 01.cbz
    │   └── Volume 02.cbz
    ├── Jardim de Papel.epub
    └── .digitalshelf/
        ├── estante.json
        └── capas/`;

function Section({ title, children }) {
  return (
    <section className="border-t border-olive-800 py-10">
      <h2 className="mb-4 text-lg font-semibold text-white">{title}</h2>
      <div className="space-y-4 text-sm leading-relaxed text-olive-400 sm:text-base">{children}</div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-safe sm:px-6">
      <header className="flex h-16 items-center justify-between pt-safe">
        <Logo />
        <a href="/" className={`text-sm ${LINK}`}>
          Abrir a estante
        </a>
      </header>

      <div className="py-10">
        <h1 className="mb-4 text-2xl font-bold text-white sm:text-3xl">DigitalShelf</h1>
        <p className="text-sm leading-relaxed text-olive-400 sm:text-base">
          Um app para organizar livros, mangás e quadrinhos. Você cadastra as obras, marca o que leu e o que tem na
          estante física, e lê os arquivos digitais no celular. A estante fica salva numa pasta do seu OneDrive.
        </p>
      </div>

      <Section title="O que dá para fazer">
        <ul className="list-disc space-y-2 pl-5">
          <li>Cadastrar obras com capa, autores, editora, nota e anotações.</li>
          <li>Dividir uma obra em volumes e marcar cada um como lido ou como na estante.</li>
          <li>Ler PDF, EPUB, MOBI, CBZ, CBR e CB7 no app Android, com o progresso salvo.</li>
          <li>Ver estatísticas de leitura: obras e volumes lidos, páginas, notas, autores e editoras.</li>
        </ul>
        <p>Exemplo de estante:</p>
        <div className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-6">
          {SAMPLE_COMICS.slice(0, 6).map((comic, index) => (
            <div key={comic.id} className={`min-w-0 ${index >= 3 ? "hidden sm:block" : ""}`}>
              <BookCover title={comic.title} finished={isComicRead(comic)} badge={<ComicBadges comic={comic} />} />
              <div className="mt-2 truncate text-xs text-olive-200">{comic.title}</div>
              <div className="truncate text-[11px] text-olive-500">{comicSubtitle(comic)}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Como o OneDrive é usado">
        <p>
          Você escolhe uma pasta do OneDrive com as obras. O DigitalShelf cria dentro dela a pasta .digitalshelf, com
          a estante (estante.json) e as capas. Cada arquivo vira um volume, e uma pasta só com imagens também.
        </p>
        <pre className="overflow-x-auto rounded-lg border border-olive-800 bg-base-900/80 p-4 font-mono text-xs leading-relaxed text-olive-300 sm:text-sm">
          {TREE}
        </pre>
        <p>
          O login é feito com a sua conta Microsoft. Os arquivos não passam por nenhum servidor do DigitalShelf. Mais
          detalhes na <a href="/privacidade" className={LINK}>política de privacidade</a>.
        </p>
      </Section>

      <Section title="Onde usar">
        <p>
          <strong className="font-semibold text-olive-200">Site:</strong> mostra e edita a estante e as estatísticas.
          Funciona no navegador do computador e do celular. Não lê os arquivos.
        </p>
        <p>
          <strong className="font-semibold text-olive-200">App Android:</strong> tem a estante e o leitor. Baixa os
          arquivos do OneDrive e guarda no aparelho para ler sem internet.{" "}
          <a href="/download" className={LINK}>Baixar o app</a>.
        </p>
        <p>
          <strong className="font-semibold text-olive-200">Programa para Windows:</strong> usa pastas do próprio
          computador em vez do OneDrive.
        </p>
        <p>As três versões usam o mesmo formato de estante, então a pasta pode ser aberta em qualquer uma delas.</p>
      </Section>

      <Section title="Estatísticas">
        <p>As estatísticas de uma estante com 12 obras ficam assim:</p>
        <StatsView comics={SAMPLE_COMICS} />
      </Section>

      <footer className="flex flex-wrap gap-x-4 gap-y-2 border-t border-olive-800 py-8 text-xs text-olive-600">
        <span>DigitalShelf {__APP_VERSION__}</span>
        <a href="/" className="hover:text-white">
          Estante
        </a>
        <a href="/download" className="hover:text-white">
          Baixar o app
        </a>
        <a href="/privacidade" className="hover:text-white">
          Privacidade
        </a>
      </footer>
    </div>
  );
}
