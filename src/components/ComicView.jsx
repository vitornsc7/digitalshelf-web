import { useState } from "react";
import {
  PiArrowLeft,
  PiBooks,
  PiBooksFill,
  PiCheckCircleFill,
  PiCircle,
  PiHeart,
  PiHeartFill,
  PiPencilSimple,
} from "react-icons/pi";
import { useProgressive } from "../hooks/useProgressive";
import { comicPages, isComicRead, ownedStatus, readingStatus, volumesOwned, volumesRead } from "../lib/shelf";
import ActivityList from "./ActivityList";
import BookCover from "./BookCover";
import { ENTER, enterDelay } from "./enter";
import FilterChips from "./shelf/FilterChips";
import { ToggleIcon } from "./shelf/VolumeRow";
import StarRating from "./StarRating";

const FOCUS = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300";
const HEADER_BUTTON = `touch-ui flex size-11 items-center justify-center rounded-full text-[22px] text-olive-300 transition-colors active:bg-base-750 desktop:size-10 desktop:text-olive-400 desktop:hover:bg-olive-900/60 desktop:hover:text-white ${FOCUS}`;
const ON = "text-olive-200";
const OFF = "text-olive-700";
const VOLUMES_FIRST = 30;

function StatePill({ active, onClick, onIcon: On, offIcon: Off, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`touch-ui flex h-9 items-center gap-2 rounded-full px-4 text-sm whitespace-nowrap transition-colors desktop:h-8 ${FOCUS} ${active
        ? "bg-olive-100 text-base-950 active:bg-white desktop:hover:bg-white"
        : "bg-olive-900/60 text-olive-300 active:bg-olive-800 desktop:bg-transparent desktop:text-olive-400 desktop:hover:bg-olive-900/60 desktop:hover:text-olive-100"
        }`}
    >
      {active ? <On className="text-base" /> : <Off className="text-base" />}
      {children}
    </button>
  );
}

function StateText({ active, onIcon: On, offIcon: Off, children }) {
  return (
    <span className="flex h-9 items-center gap-2 text-sm whitespace-nowrap text-olive-400 desktop:h-8">
      {active ? <On className={`text-base ${ON}`} /> : <Off className={`text-base ${OFF}`} />}
      {children}
    </span>
  );
}

function VolumeItem({ item, index, editable, onToggle, renderCover }) {
  return (
    <li className={`flex items-center gap-2 border-b border-olive-900 py-2 ${ENTER}`} style={enterDelay(index)}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="w-5 shrink-0 text-center text-sm text-olive-700">{index + 1}</span>
        {item.cover && <div className="w-9 shrink-0">{renderCover?.(item)}</div>}
        <div className="min-w-0 flex-1">
          <div className="truncate text-base text-olive-200">{item.title}</div>
          {item.pages > 0 && <div className="truncate text-sm text-olive-600">{item.pages} pág.</div>}
        </div>
      </div>

      {editable ? (
        <span className="-mr-2.5 flex desktop:mr-0">
          <ToggleIcon
            active={item.read}
            onChange={(read) => onToggle({ read })}
            onIcon={PiCheckCircleFill}
            offIcon={PiCircle}
            label={item.read ? "Lido" : "Marcar como lido"}
            activeClass={ON}
          />
          <ToggleIcon
            active={item.owned}
            onChange={(owned) => onToggle({ owned })}
            onIcon={PiBooksFill}
            offIcon={PiBooks}
            label={item.owned ? "Tenho na estante" : "Não tenho na estante"}
            activeClass={ON}
          />
        </span>
      ) : (
        <span className="flex gap-3 text-xl">
          {item.read ? <PiCheckCircleFill aria-label="Lido" className={ON} /> : <PiCircle className={OFF} />}
          {item.owned ? <PiBooksFill aria-label="Na estante" className={ON} /> : <PiBooks className={OFF} />}
        </span>
      )}
    </li>
  );
}

export default function ComicView({
  comic,
  cover,
  activity,
  editable,
  error,
  onBack,
  onEdit,
  onUpdate,
  renderVolumeCover,
}) {
  const hasVolumes = comic.items.length > 0;
  const [tab, setTab] = useState("volumes");
  const shownVolumes = useProgressive(comic.items.length, comic.id, VOLUMES_FIRST);

  const read = isComicRead(comic);
  const owned = ownedStatus(comic);
  const pages = comicPages(comic);
  const meta = [comic.authors.join(", "), comic.year, comic.publisher, comic.category, readingStatus(comic)].filter(Boolean);

  const readLabel = hasVolumes ? `${volumesRead(comic)}/${comic.items.length} lidos` : read ? "Lido" : "Não lido";
  const ownedLabel = hasVolumes
    ? `${volumesOwned(comic)}/${comic.items.length} na estante`
    : owned === "all"
      ? "Na estante"
      : "Não tenho";
  const flagsEditable = editable && !hasVolumes;
  const Flag = flagsEditable ? StatePill : StateText;

  const activitySection = (
    <ActivityList
      entries={activity}
      showTitle={false}
      empty="As mudanças de nota, favorito, lido e estante desta obra aparecem aqui."
    />
  );

  return (
    <div>
      <header className="flex h-16 items-center justify-between desktop:mb-8 desktop:h-10">
        <button type="button" aria-label="Voltar" onClick={onBack} className={`${HEADER_BUTTON} -ml-2.5 desktop:-ml-2`}>
          <PiArrowLeft />
        </button>
        {editable && (
          <button type="button" aria-label="Editar" onClick={onEdit} className={`${HEADER_BUTTON} -mr-2.5 desktop:-mr-2`}>
            <PiPencilSimple />
          </button>
        )}
      </header>

      <div className={`flex gap-5 desktop:gap-10 ${ENTER}`}>
        <div className="w-32 shrink-0 sm:w-40 desktop:w-48">
          <BookCover title={comic.title} {...cover} finished={read} />
        </div>
        <div className="min-w-0 flex-1 pt-1">
          <h1 className="text-2xl leading-tight font-light tracking-tight text-olive-50 [overflow-wrap:anywhere] desktop:text-3xl">
            {comic.title}
          </h1>
          {meta.length > 0 && <p className="mt-2 text-sm text-olive-500 desktop:text-base">{meta.join(" · ")}</p>}

          <div className="mt-4 flex items-center gap-3 desktop:mt-6">
            <StarRating
              value={comic.rating}
              onChange={editable ? (rating) => onUpdate({ rating }) : undefined}
              size="text-2xl"
              onClass={ON}
              offClass={OFF}
              className="desktop:gap-0.5"
            />
            {editable ? (
              <button
                type="button"
                aria-pressed={comic.favorite}
                aria-label={comic.favorite ? "Tirar dos favoritos" : "Marcar como favorito"}
                onClick={() => onUpdate({ favorite: !comic.favorite })}
                className={`touch-ui -m-2 flex size-10 items-center justify-center rounded-full text-2xl transition-[color,scale] active:scale-90 desktop:hover:scale-110 desktop:hover:text-olive-100 ${FOCUS} ${comic.favorite ? ON : OFF}`}
              >
                {comic.favorite ? <PiHeartFill /> : <PiHeart />}
              </button>
            ) : (
              <span className={`text-2xl ${comic.favorite ? ON : OFF}`} aria-label={comic.favorite ? "Favorito" : undefined}>
                {comic.favorite ? <PiHeartFill /> : <PiHeart />}
              </span>
            )}
          </div>

          <div className={`mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 ${flagsEditable ? "gap-x-2 desktop:gap-x-1" : ""}`}>
            <Flag active={read} onClick={() => onUpdate({ read: !comic.read })} onIcon={PiCheckCircleFill} offIcon={PiCircle}>
              {readLabel}
            </Flag>
            <Flag
              active={owned !== "none"}
              onClick={() => onUpdate({ owned: !comic.owned })}
              onIcon={PiBooksFill}
              offIcon={PiBooks}
            >
              {ownedLabel}
            </Flag>
            {pages > 0 && <span className="text-sm text-olive-500">{pages.toLocaleString("pt-BR")} páginas</span>}
          </div>
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-olive-300">{error}</p>}

      {comic.notes && (
        <section className={`mt-8 desktop:mt-12 ${ENTER}`} style={enterDelay(2)}>
          <h2 className="mb-2 text-sm text-olive-500">Considerações</h2>
          <p className="whitespace-pre-line text-base leading-relaxed text-olive-200">{comic.notes}</p>
        </section>
      )}

      <section className={`mt-8 desktop:mt-12 ${ENTER}`} style={enterDelay(3)}>
        {hasVolumes ? (
          <FilterChips
            compact
            filter={tab}
            onFilter={setTab}
            options={[
              { value: "volumes", label: `${comic.items.length} ${comic.items.length === 1 ? "volume" : "volumes"}` },
              { value: "activity", label: "Atividade" },
            ]}
          />
        ) : (
          <h2 className="mb-2 text-sm text-olive-500">Atividade</h2>
        )}

        {hasVolumes && tab === "volumes" ? (
          <ol className="border-t border-olive-900">
            {comic.items.slice(0, shownVolumes).map((item, index) => (
              <VolumeItem
                key={item.id}
                item={item}
                index={index}
                editable={editable}
                renderCover={renderVolumeCover}
                onToggle={(changes) =>
                  onUpdate({ items: comic.items.map((other) => (other.id === item.id ? { ...other, ...changes } : other)) })
                }
              />
            ))}
          </ol>
        ) : (
          activitySection
        )}
      </section>
    </div>
  );
}
