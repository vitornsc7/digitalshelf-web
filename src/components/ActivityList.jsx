import { useState } from "react";
import {
  PiArrowRight,
  PiBooks,
  PiBooksFill,
  PiCheckCircleFill,
  PiCircle,
  PiClockCounterClockwise,
  PiHeart,
  PiHeartFill,
  PiStar,
  PiStarFill,
} from "react-icons/pi";

const PAGE = 50;
const ENTER = "animate-[tile-in_450ms_cubic-bezier(0.2,0,0,1)_backwards] motion-reduce:animate-none";
const ENTER_LIMIT = 24;
const ON = "text-olive-200";
const OFF = "text-olive-600";

const score = (value) => String(value).replace(".", ",");
const volumesText = (entry) => (entry.count === 1 ? entry.volumes[0] : `${entry.count} volumes`);

function describe(entry) {
  const volumes = Boolean(entry.volumes?.length);
  switch (entry.type) {
    case "favorite":
      return entry.value ? [PiHeartFill, ON, "favoritou"] : [PiHeart, OFF, "tirou dos favoritos"];
    case "rating":
      if (!entry.value) return [PiStar, OFF, "tirou a nota"];
      return [PiStarFill, ON, entry.previous ? `mudou a nota de ${score(entry.previous)} para ${score(entry.value)}` : `deu nota ${score(entry.value)}`];
    case "read":
      if (entry.value) return [PiCheckCircleFill, ON, volumes ? `leu ${volumesText(entry)}` : "marcou como lida"];
      return [PiCircle, OFF, volumes ? `desmarcou ${volumesText(entry)} como lido` : "desmarcou como lida"];
    case "owned":
      if (entry.value) return [PiBooksFill, ON, volumes ? `colocou ${volumesText(entry)} na estante` : "colocou na estante"];
      return [PiBooks, OFF, volumes ? `tirou ${volumesText(entry)} da estante` : "tirou da estante"];
    default:
      return [PiCircle, OFF, "alterou"];
  }
}

const dayKey = (time) => new Date(time).toDateString();

function dayLabel(time) {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const key = dayKey(time);
  if (key === today.toDateString()) return "Hoje";
  if (key === yesterday.toDateString()) return "Ontem";
  const date = new Date(time);
  return date.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(date.getFullYear() !== today.getFullYear() ? { year: "numeric" } : {}),
  });
}

const timeLabel = (time) => new Date(time).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

function ActivityRow({ entry, index, onOpen, showTitle }) {
  const [Icon, iconClass, action] = describe(entry);
  const animated = index < ENTER_LIMIT;

  if (!showTitle) {
    return (
      <li
        className={`flex items-center gap-4 border-b border-olive-900 py-3 ${animated ? ENTER : ""}`}
        style={animated ? { animationDelay: `${index * 22}ms` } : undefined}
      >
        <Icon className={`shrink-0 text-xl ${iconClass}`} />
        <span className="min-w-0 flex-1 truncate text-base text-olive-200 first-letter:uppercase">{action}</span>
        <span className="shrink-0 text-sm tabular-nums text-olive-600">{timeLabel(entry.at)}</span>
      </li>
    );
  }

  return (
    <li
      className={`border-b border-olive-900 ${animated ? ENTER : ""}`}
      style={animated ? { animationDelay: `${index * 22}ms` } : undefined}
    >
      <button
        type="button"
        onClick={() => onOpen?.(entry)}
        className="group/row touch-ui -mx-4 flex w-[calc(100%+2rem)] items-center gap-4 px-4 py-3 text-left outline-none transition-colors active:bg-base-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-olive-300 desktop:mx-0 desktop:w-full desktop:px-0 desktop:active:bg-transparent"
      >
        <Icon className={`shrink-0 text-xl ${iconClass}`} />
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate text-base text-olive-100 decoration-olive-300 underline-offset-4 desktop:text-olive-200 desktop:group-hover/row:text-white desktop:group-hover/row:underline">
              {entry.title}
            </span>
            <PiArrowRight className="hidden shrink-0 -translate-x-1 text-lg text-olive-300 opacity-0 transition-[opacity,translate] desktop:block desktop:group-hover/row:translate-x-0 desktop:group-hover/row:opacity-100" />
          </span>
          <span className="block truncate text-sm text-olive-500">{action}</span>
        </span>
        <span className="shrink-0 text-sm tabular-nums text-olive-600">{timeLabel(entry.at)}</span>
      </button>
    </li>
  );
}

export default function ActivityList({ entries, onOpen, showTitle = true, empty }) {
  const [limit, setLimit] = useState(PAGE);

  if (!entries.length) {
    return (
      <div className={`flex flex-col items-center px-8 py-16 text-center ${ENTER}`}>
        <PiClockCounterClockwise className="mb-4 text-4xl text-olive-600" />
        <h2 className="mb-2 text-xl font-light text-olive-100">Nada por aqui ainda</h2>
        <p className="max-w-sm text-sm text-olive-500">
          {empty || "Marque uma obra como lida, dê nota, favorite ou coloque na estante."}
        </p>
      </div>
    );
  }

  const shown = entries.slice(0, limit);
  const days = [];
  for (const entry of shown) {
    const key = dayKey(entry.at);
    if (days.at(-1)?.key !== key) days.push({ key, label: dayLabel(entry.at), entries: [] });
    days.at(-1).entries.push(entry);
  }

  let index = 0;
  return (
    <div className="pb-8">
      {days.map((day) => (
        <section key={day.key} className="mb-8">
          <h2 className="mb-1 text-sm text-olive-500 first-letter:uppercase">{day.label}</h2>
          <ul className="border-t border-olive-900">
            {day.entries.map((entry) => (
              <ActivityRow key={entry.id} entry={entry} index={index++} onOpen={onOpen} showTitle={showTitle} />
            ))}
          </ul>
        </section>
      ))}

      {entries.length > limit && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setLimit(limit + PAGE)}
            className="touch-ui h-10 rounded-full bg-olive-900/60 px-5 text-sm text-olive-200 outline-none transition-colors active:bg-olive-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300 desktop:h-8 desktop:bg-transparent desktop:px-4 desktop:text-olive-400 desktop:hover:bg-olive-900/60 desktop:hover:text-olive-100"
          >
            Mostrar mais
          </button>
        </div>
      )}
    </div>
  );
}
