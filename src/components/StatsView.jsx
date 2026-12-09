import { useMemo } from "react";
import { computeStats } from "../lib/shelf";
import StarRating from "./StarRating";
import { FROST } from "./surface";

const number = (value) => value.toLocaleString("pt-BR");
const percent = (part, total) => (total ? Math.round((part / total) * 100) : 0);

const CARD = `rounded-xl border border-base-700 bg-base-850 p-4 light:border-black/[0.07] desktop:rounded-lg desktop:border-olive-800 desktop:bg-olive-900/40 ${FROST}`;
const LABEL = "text-xs font-semibold uppercase tracking-wider text-olive-400 desktop:text-olive-500";

function Bar({ value, className = "bg-olive-400" }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-track">
      <div className={`h-full rounded-full ${className}`} style={{ width: `${Math.min(value, 100)}%` }} />
    </div>
  );
}

function BigStat({ label, value, detail, progress, barClass }) {
  return (
    <div className={CARD}>
      <div className={LABEL}>{label}</div>
      <div className="mt-1 text-2xl font-bold text-white tabular-nums">{value}</div>
      {detail && <div className="mt-0.5 text-xs text-olive-400">{detail}</div>}
      {progress !== undefined && (
        <div className="mt-3">
          <Bar value={progress} className={barClass} />
        </div>
      )}
    </div>
  );
}

function Ranking({ title, entries }) {
  return (
    <div className={CARD}>
      <div className={`${LABEL} mb-3`}>{title}</div>
      {entries.length === 0 ? (
        <p className="text-sm text-olive-500">Nada ainda.</p>
      ) : (
        <ol className="space-y-2">
          {entries.map(([name, data], index) => (
            <li key={name} className="flex items-center gap-3 text-sm">
              <span className="w-5 shrink-0 text-right text-xs text-olive-500">{index + 1}</span>
              <span className="min-w-0 flex-1 truncate text-olive-100">{name}</span>
              <span className="shrink-0 text-xs text-olive-400 tabular-nums">
                {data.read}/{data.works}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function StatsView({ comics }) {
  const stats = useMemo(() => computeStats(comics), [comics]);

  if (!stats.works) {
    return <p className="py-10 text-center text-sm text-olive-400">Nenhuma obra na estante ainda.</p>;
  }

  const ratingRows = Object.entries(stats.ratings)
    .map(([value, count]) => [Number(value), count])
    .sort((a, b) => b[0] - a[0]);
  const maxRating = Math.max(...ratingRows.map(([, count]) => count), 1);

  const topAuthors = Object.entries(stats.authors)
    .sort((a, b) => b[1].read - a[1].read || b[1].works - a[1].works)
    .slice(0, 10);
  const topPublishers = Object.entries(stats.publishers)
    .sort((a, b) => b[1].works - a[1].works || b[1].read - a[1].read)
    .slice(0, 10);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <BigStat
          label="Obras lidas"
          value={`${number(stats.worksRead)} / ${number(stats.works)}`}
          detail={`${percent(stats.worksRead, stats.works)}% · ${number(stats.worksUnread)} para ler`}
          progress={percent(stats.worksRead, stats.works)}
        />
        <BigStat
          label="Volumes lidos"
          value={`${number(stats.volumesRead)} / ${number(stats.volumes)}`}
          detail={`${percent(stats.volumesRead, stats.volumes)}% · ${number(stats.volumesUnread)} para ler`}
          progress={percent(stats.volumesRead, stats.volumes)}
        />
        <BigStat
          label="Páginas lidas"
          value={number(stats.pagesRead)}
          detail={stats.pagesTotal > stats.pagesRead ? `de ${number(stats.pagesTotal)} registradas` : null}
        />
        <BigStat label="Lendo agora" value={number(stats.reading)} detail="séries com volumes lidos" />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className={CARD}>
          <div className={`${LABEL} mb-3`}>Estante</div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              ["Completas", stats.owned.all, "text-olive-200"],
              ["Incompletas", stats.owned.partial, "text-olive-400"],
              ["Não tenho", stats.owned.none, "text-olive-400"],
            ].map(([label, value, color]) => (
              <div key={label}>
                <div className={`text-xl font-bold tabular-nums ${color}`}>{number(value)}</div>
                <div className="text-xs text-olive-500">{label}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 text-xs text-olive-400">
            {number(stats.volumesOwned)} de {number(stats.volumes)} volumes na estante
          </div>
          <div className="mt-2">
            <Bar value={percent(stats.volumesOwned, stats.volumes)} className="bg-olive-300" />
          </div>
        </div>

        <div className={CARD}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className={LABEL}>Notas</div>
            <div className="flex items-center gap-2 text-xs text-olive-400">
              {stats.averageRating && <StarRating value={Math.round(stats.averageRating * 2) / 2} size="text-sm" />}
              média {stats.averageRating ? stats.averageRating.toFixed(2).replace(".", ",") : "-"} · {stats.rated}{" "}
              com nota · {stats.favorites} favoritos
            </div>
          </div>
          <div className="space-y-1">
            {ratingRows.map(([value, count]) => (
              <div key={value} className="flex items-center gap-2 text-xs">
                <span className="w-7 shrink-0 text-right text-olive-400 tabular-nums">
                  {String(value).replace(".", ",")}
                </span>
                <div className="flex-1">
                  <Bar value={(count / maxRating) * 100} className="bg-olive-300" />
                </div>
                <span className="w-6 shrink-0 text-olive-400 tabular-nums">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={CARD}>
        <div className={`${LABEL} mb-3`}>Por categoria</div>
        <div className="space-y-3">
          {Object.entries(stats.byCategory)
            .sort((a, b) => b[1].works - a[1].works)
            .map(([category, data]) => (
              <div key={category}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-olive-100">{category}</span>
                  <span className="text-xs text-olive-400 tabular-nums">
                    {data.read} de {data.works} lidas
                  </span>
                </div>
                <Bar value={percent(data.read, data.works)} />
              </div>
            ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Ranking title="Autores mais lidos" entries={topAuthors} />
        <Ranking title="Editoras na estante" entries={topPublishers} />
      </div>
    </div>
  );
}
