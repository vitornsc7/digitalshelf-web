import { useMemo } from "react";
import { computeStats } from "../lib/shelf";
import CountUp from "./CountUp";

const number = (value) => value.toLocaleString("pt-BR");
const percent = (part, total) => (total ? Math.round((part / total) * 100) : 0);
const decimal = (value) => String(value).replace(".", ",");

const ENTER = "animate-[tile-in_500ms_cubic-bezier(0.2,0,0,1)_backwards] motion-reduce:animate-none";
const GROW = "origin-left animate-[bar-grow_1000ms_cubic-bezier(0.2,0,0,1)_backwards] motion-reduce:animate-none";
const RISE = "origin-bottom animate-[bar-rise_900ms_cubic-bezier(0.2,0,0,1)_backwards] motion-reduce:animate-none";

const LABEL = "mb-4 text-sm text-olive-500 desktop:mb-5";
const BIG = "text-2xl font-light tracking-tight text-white tabular-nums desktop:text-3xl";
const DETAIL = "mt-1 text-sm text-olive-600";

const delay = (ms) => ({ animationDelay: `${ms}ms` });

function Bar({ value, at }) {
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-track">
      <div className={`h-full rounded-full bg-olive-300 ${GROW}`} style={{ width: `${Math.min(value, 100)}%`, ...delay(at) }} />
    </div>
  );
}

function Block({ title, at, className = "", children }) {
  return (
    <section className={`${ENTER} ${className}`} style={delay(at)}>
      {title && <h2 className={LABEL}>{title}</h2>}
      {children}
    </section>
  );
}

function BigStat({ label, value, total, detail, progress, at }) {
  return (
    <Block at={at}>
      <div className="text-sm text-olive-500">{label}</div>
      <div className={`mt-2 ${BIG}`}>
        <CountUp value={value} delay={at} />
        {total !== undefined && <span className="text-olive-600"> / {number(total)}</span>}
      </div>
      {detail && <div className={DETAIL}>{detail}</div>}
      {progress !== undefined && (
        <div className="mt-3">
          <Bar value={progress} at={at + 200} />
        </div>
      )}
    </Block>
  );
}

function Ranking({ title, entries, at }) {
  return (
    <Block title={title} at={at}>
      {entries.length === 0 ? (
        <p className="text-sm text-olive-600">Nada ainda.</p>
      ) : (
        <ol className="space-y-2.5">
          {entries.map(([name, data], index) => (
            <li key={name} className={`flex items-center gap-3 text-[15px] desktop:text-base ${ENTER}`} style={delay(at + 120 + index * 35)}>
              <span className="w-5 shrink-0 text-right text-sm text-olive-700 tabular-nums">{index + 1}</span>
              <span className="min-w-0 flex-1 truncate text-olive-300">{name}</span>
              <span className="shrink-0 text-sm text-olive-600 tabular-nums">
                {data.read}/{data.works}
              </span>
            </li>
          ))}
        </ol>
      )}
    </Block>
  );
}

function RatingChart({ ratings, at }) {
  const rows = Object.entries(ratings)
    .map(([value, count]) => [Number(value), count])
    .sort((a, b) => a[0] - b[0]);
  const max = Math.max(...rows.map(([, count]) => count), 1);

  return (
    <div className="flex h-32 items-end gap-1.5 desktop:h-40 desktop:gap-3">
      {rows.map(([value, count], index) => (
        <div key={value} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
          <span className={`text-xs tabular-nums desktop:text-sm ${count ? "text-olive-400" : "text-olive-700"}`}>{count}</span>
          <div className="flex w-full flex-1 items-end">
            <div
              className={`w-full rounded-t-sm ${count ? "bg-olive-300" : "bg-track"} ${RISE}`}
              style={{ height: count ? `${(count / max) * 100}%` : "2px", ...delay(at + index * 45) }}
            />
          </div>
          <span className="text-xs text-olive-600 tabular-nums desktop:text-sm">{decimal(value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function StatsBoard({ comics }) {
  const stats = useMemo(() => computeStats(comics), [comics]);

  if (!stats.works) {
    return <p className="py-10 text-center text-sm text-olive-500">Nenhuma obra na estante ainda.</p>;
  }

  const categories = Object.entries(stats.byCategory).sort((a, b) => b[1].works - a[1].works);
  const topAuthors = Object.entries(stats.authors)
    .sort((a, b) => b[1].read - a[1].read || b[1].works - a[1].works)
    .slice(0, 10);
  const topPublishers = Object.entries(stats.publishers)
    .sort((a, b) => b[1].works - a[1].works || b[1].read - a[1].read)
    .slice(0, 10);

  return (
    <div className="space-y-12 desktop:space-y-16">
      <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4 desktop:gap-x-10 desktop:gap-y-10">
        <BigStat
          label="Obras lidas"
          value={stats.worksRead}
          total={stats.works}
          detail={`${percent(stats.worksRead, stats.works)}% · ${number(stats.worksUnread)} para ler`}
          progress={percent(stats.worksRead, stats.works)}
          at={0}
        />
        <BigStat
          label="Volumes lidos"
          value={stats.volumesRead}
          total={stats.volumes}
          detail={`${percent(stats.volumesRead, stats.volumes)}% · ${number(stats.volumesUnread)} para ler`}
          progress={percent(stats.volumesRead, stats.volumes)}
          at={70}
        />
        <BigStat
          label="Páginas lidas"
          value={stats.pagesRead}
          detail={stats.pagesTotal > stats.pagesRead ? `de ${number(stats.pagesTotal)} registradas` : null}
          at={140}
        />
        <BigStat label="Lendo agora" value={stats.reading} detail="séries com volumes lidos" at={210} />
      </div>

      <div className="grid gap-12 desktop:grid-cols-2 desktop:gap-x-16">
        <Block title="Estante" at={300}>
          <div className="grid grid-cols-3 gap-4">
            {[
              ["Completas", stats.owned.all],
              ["Incompletas", stats.owned.partial],
              ["Não tenho", stats.owned.none],
            ].map(([label, value]) => (
              <div key={label}>
                <div className={BIG}>
                  <CountUp value={value} delay={300} />
                </div>
                <div className={DETAIL}>{label}</div>
              </div>
            ))}
          </div>
          <div className={`mt-6 mb-2 ${DETAIL}`}>
            {number(stats.volumesOwned)} de {number(stats.volumes)} volumes na estante
          </div>
          <Bar value={percent(stats.volumesOwned, stats.volumes)} at={500} />
        </Block>

        <Block title="Notas" at={360}>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className={BIG}>{stats.averageRating ? stats.averageRating.toFixed(2).replace(".", ",") : "-"}</div>
              <div className={DETAIL}>média</div>
            </div>
            <div>
              <div className={BIG}>
                <CountUp value={stats.rated} delay={360} />
              </div>
              <div className={DETAIL}>com nota</div>
            </div>
            <div>
              <div className={BIG}>
                <CountUp value={stats.favorites} delay={360} />
              </div>
              <div className={DETAIL}>favoritos</div>
            </div>
          </div>
        </Block>
      </div>

      <Block title="Distribuição das notas" at={440}>
        <RatingChart ratings={stats.ratings} at={540} />
      </Block>

      <Block title="Por categoria" at={520}>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-x-12 gap-y-6">
          {categories.map(([category, data], index) => (
            <div key={category} className="min-w-0">
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <span className="truncate text-base text-olive-300">{category}</span>
                <span className="shrink-0 text-sm text-olive-600 tabular-nums">
                  {data.read} de {data.works}
                </span>
              </div>
              <Bar value={percent(data.read, data.works)} at={620 + Math.min(index, 20) * 40} />
            </div>
          ))}
        </div>
      </Block>

      <div className="grid gap-12 desktop:grid-cols-2 desktop:gap-x-16">
        <Ranking title="Autores mais lidos" entries={topAuthors} at={600} />
        <Ranking title="Editoras na estante" entries={topPublishers} at={660} />
      </div>
    </div>
  );
}
