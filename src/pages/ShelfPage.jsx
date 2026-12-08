import { useEffect, useMemo, useRef, useState } from "react";
import { PiBooks, PiBooksDuotone, PiMagnifyingGlass, PiPlusBold } from "react-icons/pi";
import CoverTile from "../components/CoverTile";
import { DESKTOP_COVER_GRID } from "../components/grid";
import { PageHeader } from "../components/layout";
import PageLoader from "../components/PageLoader";
import ComicBadges from "../components/shelf/ComicBadges";
import ShelfToolbar from "../components/shelf/ShelfToolbar";
import { Button, EmptyState } from "../components/ui";
import { initialOf } from "../lib/letters";
import {
  comicSubtitle,
  isComicRead,
  matchesFilter,
  matchesQuery,
  newComic,
  SHELF_FILTERS,
  sortComics,
} from "../lib/shelf";
import { comicCoverName, useShelf, useShelfImage } from "../lib/store";
import ComicEditPage from "./ComicEditPage";

const REPEAT_INTERVAL_MS = 150;

function ComicTile({ comic, onOpen }) {
  const cover = useShelfImage(comicCoverName(comic));

  return (
    <CoverTile
      title={comic.title}
      subtitle={comicSubtitle(comic)}
      cover={cover}
      finished={isComicRead(comic)}
      badge={<ComicBadges comic={comic} />}
      onOpen={onOpen}
    />
  );
}

export default function ShelfPage({ ready, onSetup }) {
  const { shelf, loading, error } = useShelf();
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const entries = useMemo(
    () => (shelf?.comics || []).filter((comic) => matchesQuery(comic, query)).map((comic) => ({ comic })),
    [shelf, query],
  );

  const counts = useMemo(
    () =>
      Object.fromEntries(
        SHELF_FILTERS.map((option) => [
          option.value,
          entries.filter(({ comic }) => matchesFilter(comic, option.value)).length,
        ]),
      ),
    [entries],
  );

  const comics = useMemo(
    () => sortComics(entries.filter(({ comic }) => matchesFilter(comic, filter))),
    [entries, filter],
  );

  const tiles = useRef(new Map());
  const lastJump = useRef({ letter: null, index: -1, time: 0 });

  const indexesByLetter = useMemo(() => {
    const map = new Map();
    comics.forEach(({ comic }, index) => {
      const letter = initialOf(comic.authors[0]);
      if (!map.has(letter)) map.set(letter, []);
      map.get(letter).push(index);
    });
    return map;
  }, [comics]);

  useEffect(() => {
    lastJump.current = { letter: null, index: -1, time: 0 };
  }, [comics]);

  useEffect(() => {
    if (editing || !comics.length) return undefined;

    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
      if (event.target.closest?.("input, textarea, select, [contenteditable='true']")) return;

      const letter = initialOf(event.key);
      const matches = indexesByLetter.get(letter);
      if (!matches) return;

      event.preventDefault();
      const previous = lastJump.current;
      const now = performance.now();
      if (event.repeat && now - previous.time < REPEAT_INTERVAL_MS) return;

      const index =
        previous.letter === letter ? (matches.find((item) => item > previous.index) ?? matches[0]) : matches[0];
      lastJump.current = { letter, index, time: now };

      const tile = tiles.current.get(comics[index].comic.id);
      if (!tile) return;
      tile.scrollIntoView({ block: "center", behavior: event.repeat ? "auto" : "smooth" });
      tile.querySelector("button")?.focus({ preventScroll: true });
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [comics, editing, indexesByLetter]);

  if (editing) {
    return <ComicEditPage comic={editing} onClose={() => setEditing(null)} />;
  }

  if (!shelf) {
    if (loading) return <PageLoader />;
    if (!ready) {
      return (
        <EmptyState icon={PiBooksDuotone} title="Conecte o OneDrive">
          <p className="mb-5">
            A estante fica na pasta das obras no OneDrive, em .digitalshelf/estante.json. Configure o
            app do Azure e escolha a pasta em Ajustes.
          </p>
          <Button onClick={onSetup}>Abrir os ajustes</Button>
        </EmptyState>
      );
    }
    return <p className="py-10 text-center text-sm text-olive-400">{error || "Estante indisponível."}</p>;
  }

  const createComic = () => setEditing(newComic());

  return (
    <div>
      <PageHeader
        icon={PiBooks}
        title="Estante"
        description="Obras com nota, considerações, volumes lidos e o que você tem na estante."
      >
        <Button className="px-4! font-semibold!" onClick={createComic} disabled={!ready}>
          <PiPlusBold /> Nova obra
        </Button>
      </PageHeader>

      <div className="relative mb-8">
        <PiMagnifyingGlass className="absolute top-1/2 left-3.5 -translate-y-1/2 text-base text-olive-500" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por título, autor, editora ou categoria"
          className="w-full rounded-lg border-2 border-olive-800 bg-olive-900/70 py-2 pr-4 pl-10 text-sm text-olive-300 outline-none transition-colors placeholder:text-olive-500 focus:border-olive-400"
        />
      </div>

      {entries.length > 0 && <ShelfToolbar filter={filter} onFilter={setFilter} counts={counts} />}

      {comics.length === 0 ? (
        <EmptyState icon={PiBooksDuotone} title={query || filter !== "all" ? "Nada encontrado" : "Estante vazia"}>
          {query || filter !== "all" ? (
            "Nenhuma obra com essa busca ou filtro."
          ) : (
            <>
              <p className="mb-5">Cadastre a primeira obra com capa, autores, nota e volumes.</p>
              <Button className="px-4! font-semibold!" onClick={createComic} disabled={!ready}>
                <PiPlusBold /> Nova obra
              </Button>
            </>
          )}
        </EmptyState>
      ) : (
        <div
          className={`${DESKTOP_COVER_GRID} [&>*]:transition-opacity [&>*]:duration-200 [&:has(:focus-visible)>*:not(:has(:focus-visible))]:opacity-35`}
        >
          {comics.map(({ comic }) => (
            <div
              key={comic.id}
              data-scroll-letter={initialOf(comic.authors[0])}
              className="min-w-0 scroll-my-24"
              ref={(element) => {
                if (element) tiles.current.set(comic.id, element);
                else tiles.current.delete(comic.id);
              }}
            >
              <ComicTile comic={comic} onOpen={() => setEditing(comic)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
