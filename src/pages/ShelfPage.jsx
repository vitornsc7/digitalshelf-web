import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  PiArrowLeft,
  PiBooksDuotone,
  PiClockCounterClockwise,
  PiListBullets,
  PiMagnifyingGlass,
  PiPlus,
  PiSquaresFour,
  PiX,
} from "react-icons/pi";
import ActivityList from "../components/ActivityList";
import BookCover from "../components/BookCover";
import ComicView from "../components/ComicView";
import ComicRows from "../components/ComicRows";
import ComicTable from "../components/ComicTable";
import CoverTile from "../components/CoverTile";
import { DESKTOP_COVER_GRID } from "../components/grid";
import PageLoader from "../components/PageLoader";
import CoverMeta from "../components/shelf/CoverMeta";
import FilterChips from "../components/shelf/FilterChips";
import { Button, EmptyState } from "../components/ui";
import { initialOf } from "../lib/letters";
import { collectActivity, matchesFilter, matchesQuery, newComic, sortComics } from "../lib/shelf";
import { comicCoverName, quickUpdateComic, useShelf, useShelfImage } from "../lib/store";
import { readJson, writeJson } from "../lib/storage";
import { useWide } from "../hooks/useWide";
import ComicEditPage from "./ComicEditPage";

const REPEAT_INTERVAL_MS = 150;

const VIEW_KEY = "digitalshelf-web:shelf-view";

const ENTER_STEP_MS = 22;
const ENTER_MAX_STEPS = 24;
const ENTER = "animate-[tile-in_450ms_cubic-bezier(0.2,0,0,1)_backwards] motion-reduce:animate-none";

const enterDelay = (index) => ({ animationDelay: `${Math.min(index, ENTER_MAX_STEPS) * ENTER_STEP_MS}ms` });

const HEADER_BUTTON =
  "flex size-11 items-center justify-center rounded-full text-[22px] text-olive-300 outline-none transition-colors active:bg-base-750 desktop:size-10 desktop:text-olive-400 desktop:hover:bg-olive-900/60 desktop:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300";

function VolumeCover({ item }) {
  const cover = useShelfImage(item.cover);
  return <BookCover title={item.title} cover={cover} pending={cover === undefined} compact />;
}

function ComicTile({ comic, onOpen }) {
  const cover = useShelfImage(comicCoverName(comic));

  return (
    <CoverTile
      title={comic.title}
      cover={cover}
      pending={cover === undefined}
      meta={<CoverMeta comic={comic} />}
      onOpen={onOpen}
    />
  );
}

function ComicViewScreen({ comic, ...props }) {
  const cover = useShelfImage(comicCoverName(comic));
  return <ComicView key={comic.id} comic={comic} cover={{ cover, pending: cover === undefined }} renderVolumeCover={(item) => <VolumeCover item={item} />} {...props} />;
}

export default function ShelfPage({ ready, onSetup }) {
  const { shelf, loading, error } = useShelf();
  const [editing, setEditingState] = useState(null);
  const [activity, setActivityState] = useState(false);
  const [viewing, setViewingState] = useState(null);
  const [viewError, setViewError] = useState("");
  const shelfScroll = useRef(0);
  const away = Boolean(editing || activity || viewing);
  const leaveShelf = () => {
    if (!away) shelfScroll.current = window.scrollY;
  };
  const setEditing = (value) => {
    if (value) leaveShelf();
    setEditingState(value);
  };
  const setActivity = (value) => {
    if (value) leaveShelf();
    setActivityState(value);
  };
  const setViewing = (value) => {
    if (value) leaveShelf();
    setViewError("");
    setViewingState(value);
  };
  useLayoutEffect(() => {
    window.scrollTo(0, editing || activity || viewing ? 0 : shelfScroll.current);
  }, [editing, activity, viewing]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [searching, setSearching] = useState(false);
  const wide = useWide();
  const [view, setView] = useState(() => (readJson(VIEW_KEY) === "list" ? "list" : "grid"));

  const entries = useMemo(
    () => (shelf?.comics || []).filter((comic) => matchesQuery(comic, query)).map((comic) => ({ comic })),
    [shelf, query],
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

  const viewedComic = viewing && shelf?.comics.find((item) => item.id === viewing);
  if (viewing && !viewedComic && shelf) setViewingState(null);

  if (viewedComic) {
    const comicActivity = (Array.isArray(shelf.activity) ? shelf.activity : [])
      .filter((entry) => entry.comicId === viewedComic.id)
      .sort((a, b) => b.at - a.at);

    return (
      <ComicViewScreen
        comic={viewedComic}
        activity={comicActivity}
        editable={ready}
        error={viewError}
        onBack={() => setViewing(null)}
        onEdit={() => setEditing(viewedComic)}
        onUpdate={(changes) => {
          setViewError("");
          quickUpdateComic(viewedComic.id, changes).catch((saveError) => setViewError(saveError.message));
        }}
      />
    );
  }

  if (activity) {
    const openFromActivity = (entry) => {
      if (shelf?.comics.some((item) => item.id === entry.comicId)) setViewing(entry.comicId);
    };

    return (
      <div>
        <header className="mb-8 flex h-11 items-center gap-1 desktop:mb-10 desktop:h-10 desktop:gap-2">
          <button
            type="button"
            aria-label="Voltar à estante"
            onClick={() => setActivity(false)}
            className={`-ml-2.5 desktop:-ml-2 ${HEADER_BUTTON}`}
          >
            <PiArrowLeft />
          </button>
          <h1 className="text-2xl font-light tracking-tight text-white">Atividade</h1>
        </header>
        <ActivityList entries={collectActivity([shelf])} onOpen={openFromActivity} />
      </div>
    );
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
  const total = shelf.comics.length;

  const closeSearch = () => {
    setQuery("");
    setSearching(false);
  };

  const changeView = (next) => {
    setView(next);
    writeJson(VIEW_KEY, next);
  };


  const trackTile = (id, element) => {
    if (element) tiles.current.set(id, element);
    else tiles.current.delete(id);
  };

  return (
    <div>
      <header className="mb-5 flex h-11 items-center justify-between gap-2 desktop:mb-6 desktop:h-10 desktop:gap-4">
        {searching ? (
          <div className="flex h-11 min-w-0 flex-1 items-center gap-3 border-b border-olive-800 focus-within:border-olive-400 desktop:h-10 desktop:focus-within:border-olive-500">
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => event.key === "Escape" && closeSearch()}
              onBlur={() => !query && setSearching(false)}
              placeholder="Título, autor, editora ou categoria"
              className="min-w-0 flex-1 bg-transparent text-base font-light text-white outline-none placeholder:text-olive-600 animate-fade-in desktop:text-lg"
            />
            <PiMagnifyingGlass className="shrink-0 text-xl text-olive-500 animate-fade-in desktop:text-[22px]" />
          </div>
        ) : (
          <h1 className="min-w-0 truncate text-2xl font-light tracking-tight text-white">
            Estante
            {total > 0 && <span className="ml-2.5 text-olive-600 desktop:ml-3">{total}</span>}
          </h1>
        )}

        <div className="-mr-2.5 flex shrink-0 items-center desktop:-mr-2">
          {searching ? (
            <button
              type="button"
              aria-label="Fechar busca"
              onMouseDown={(event) => event.preventDefault()}
              onClick={closeSearch}
              className={`${HEADER_BUTTON} animate-fade-in`}
            >
              <PiX />
            </button>
          ) : (
            <button type="button" aria-label="Buscar" onClick={() => setSearching(true)} className={HEADER_BUTTON}>
              <PiMagnifyingGlass />
            </button>
          )}
          {!searching && (
            <button type="button" aria-label="Atividade" onClick={() => setActivity(true)} className={HEADER_BUTTON}>
              <PiClockCounterClockwise />
            </button>
          )}
          <button
            type="button"
            aria-label={view === "list" ? "Ver capas" : "Ver lista"}
            onClick={() => changeView(view === "list" ? "grid" : "list")}
            className={HEADER_BUTTON}
          >
            {view === "list" ? <PiSquaresFour /> : <PiListBullets />}
          </button>
          {ready && (
            <button type="button" aria-label="Nova obra" onClick={createComic} className={HEADER_BUTTON}>
              <PiPlus />
            </button>
          )}
        </div>
      </header>

      {total > 0 && <FilterChips filter={filter} onFilter={setFilter} />}

      {comics.length === 0 ? (
        <EmptyState icon={PiBooksDuotone} title={query || filter !== "all" ? "Nada encontrado" : "Estante vazia"}>
          {query || filter !== "all" ? (
            "Nenhuma obra com essa busca ou filtro."
          ) : (
            <>
              <p className="mb-5">Cadastre a primeira obra com capa, autores, nota e volumes.</p>
              <Button onClick={createComic} disabled={!ready}>
                <PiPlus /> Nova obra
              </Button>
            </>
          )}
        </EmptyState>
      ) : view === "list" ? (
        wide ? (
          <ComicTable
            key={filter}
            entries={comics}
            onOpen={({ comic }) => setViewing(comic.id)}
            enterDelay={enterDelay}
            letterOf={({ comic }) => initialOf(comic.authors[0])}
            itemRef={(entry, element) => trackTile(entry.comic.id, element)}
          />
        ) : (
          <ComicRows
            key={filter}
            entries={comics}
            onOpen={({ comic }) => setViewing(comic.id)}
            letterOf={({ comic }) => initialOf(comic.authors[0])}
          />
        )
      ) : (
        <div
          key={filter}
          className={`${DESKTOP_COVER_GRID} [&>*]:transition-opacity [&>*]:duration-200 [&:has(:focus-visible)>*:not(:has(:focus-visible))]:opacity-35`}
        >
          {comics.map(({ comic }, index) => (
            <div
              key={comic.id}
              data-scroll-letter={initialOf(comic.authors[0])}
              className={`min-w-0 scroll-my-24 ${ENTER}`}
              style={enterDelay(index)}
              ref={(element) => trackTile(comic.id, element)}
            >
              <ComicTile comic={comic} onOpen={() => setViewing(comic.id)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
