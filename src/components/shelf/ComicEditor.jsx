import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  PiBooks,
  PiBooksFill,
  PiCheckCircleFill,
  PiCircle,
  PiHeart,
  PiHeartFill,
  PiImageBold,
  PiMinus,
  PiMinusBold,
  PiPlus,
  PiPlusBold,
  PiSortAscendingLight,
  PiTrashBold,
} from "react-icons/pi";
import { collator } from "../../lib/formats";
import { splitList } from "../../lib/shelf";
import BookCover from "../BookCover";
import StarRating from "../StarRating";
import { Button } from "../ui";
import AutocompleteInput from "./AutocompleteInput";
import ImageProcessing from "./ImageProcessing";
import PagesInput from "./PagesInput";
import { INPUT } from "./styles";
import VolumeRow from "./VolumeRow";

function Field({ label, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs font-semibold text-olive-300 desktop:mb-0.5 desktop:text-sm desktop:font-normal desktop:text-olive-600">
        {label}
      </span>
      {children}
    </label>
  );
}

function FlagButton({ active, onClick, onIcon: On, offIcon: Off, children, activeClass, disabled }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-10 w-full items-center gap-2 rounded-lg border px-3 text-sm whitespace-nowrap transition-colors disabled:opacity-60 sm:w-auto desktop:h-8 desktop:rounded-full desktop:border-0 desktop:px-4 desktop:outline-none desktop:focus-visible:outline-2 desktop:focus-visible:outline-offset-2 desktop:focus-visible:outline-olive-300 ${active
        ? `${activeClass} border-current/40 bg-current/10 desktop:bg-olive-100! desktop:text-base-950!`
        : "border-base-600 text-olive-300 desktop:text-olive-400 desktop:hover:bg-olive-900/60 desktop:hover:text-olive-100"
        }`}
    >
      {active ? <On className="text-lg desktop:text-base" /> : <Off className="text-lg desktop:text-base" />}
      {children}
    </button>
  );
}

const COVER_KEY = "__cover__";

const NO_SUGGESTIONS = { authors: [], publishers: [], categories: [] };

const DESKTOP_HINTS = {
  title: "Obrigatório",
  authors: "Separe com vírgulas",
  year: "Opcional",
  publisher: "Opcional",
  category: "Opcional",
  notes: "Opcional",
  pages: "Opcional",
  volume: "Título",
};

const MOBILE_HINTS = {
  title: "Título",
  authors: "Autores",
  year: "Opcional",
  publisher: "Opcional",
  category: "Opcional",
  notes: "Considerações",
};

const newItem = (number) => ({
  id: crypto.randomUUID(),
  title: `Volume ${number}`,
  pages: null,
  read: false,
  owned: false,
});

export default function ComicEditor({
  comic: initial,
  libraries,
  libraryId: initialLibraryId,
  coverSrc,
  onPickCoverFile,
  volumeCoverSrc,
  onSave,
  onDelete,
  onCancel,
  onSavingChange,
  desktop = false,
  suggestions = NO_SUGGESTIONS,
}) {
  const hints = desktop ? DESKTOP_HINTS : MOBILE_HINTS;
  const [libraryId, setLibraryId] = useState(initialLibraryId || libraries[0]?.libraryId);
  const [draft, setDraft] = useState(() => ({
    ...initial,
    items: (initial.items || []).map((item) => ({ pages: null, read: false, owned: false, ...item })),
    authorsText: (initial.authors || []).join(", "),
    yearText: initial.year ? String(initial.year) : "",
  }));
  const [pendingCover, setPendingCover] = useState(null);
  const [itemCovers, setItemCovers] = useState({});
  const [addingVolumes, setAddingVolumes] = useState(false);
  const [volumeCount, setVolumeCount] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [processing, setProcessing] = useState(() => new Set());
  const busyImages = processing.size > 0;

  const onSavingChangeRef = useRef(onSavingChange);
  useLayoutEffect(() => {
    onSavingChangeRef.current = onSavingChange;
  });

  useEffect(() => {
    onSavingChangeRef.current?.(saving);
  }, [saving]);
  const [error, setError] = useState("");

  const set = (changes) => setDraft((current) => ({ ...current, ...changes }));
  const setItem = (index, item) => {
    const items = [...draft.items];
    items[index] = item;
    set({ items });
  };

  const moveItem = (index, delta) => {
    const items = [...draft.items];
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    set({ items });
  };

  const items = draft.items;
  const hasItems = items.length > 0;
  const readCount = items.filter((item) => item.read).length;
  const ownedCount = items.filter((item) => item.owned).length;
  const itemPages = items.reduce((sum, item) => sum + (item.pages || 0), 0);
  const allRead = hasItems ? readCount === items.length : draft.read;
  const allOwned = hasItems ? ownedCount === items.length : draft.owned;

  const previewCover = pendingCover?.type === "remove" ? null : pendingCover?.previewUrl || coverSrc;

  const itemCoverPreview = (item) => {
    const pending = itemCovers[item.id];
    if (pending?.type === "remove") return null;
    return pending?.previewUrl || volumeCoverSrc?.(item) || null;
  };

  async function pickImage(key) {
    try {
      return await onPickCoverFile(() =>
        setProcessing((current) => new Set(current).add(key)),
      );
    } finally {
      setProcessing((current) => {
        if (!current.has(key)) return current;
        const next = new Set(current);
        next.delete(key);
        return next;
      });
    }
  }

  async function pickItemCover(item) {
    if (processing.has(item.id)) return;
    const picked = await pickImage(item.id);
    if (picked) setItemCovers((current) => ({ ...current, [item.id]: { type: "file", ...picked } }));
  }

  function removeItemCover(item) {
    setItemCovers((current) => {
      const next = { ...current };
      if (item.cover) next[item.id] = { type: "remove" };
      else delete next[item.id];
      return next;
    });
  }

  function toggleAll(field) {
    const all = items.every((item) => item[field]);
    set({ items: items.map((item) => ({ ...item, [field]: !all })) });
  }

  async function pickFile() {
    if (processing.has(COVER_KEY)) return;
    const picked = await pickImage(COVER_KEY);
    if (picked) setPendingCover({ type: "file", ...picked });
  }

  const MAX_NEW_VOLUMES = 500;
  const changeVolumeCount = (value) =>
    setVolumeCount(value === "" ? "" : Math.min(Math.max(Number(value) || 0, 1), MAX_NEW_VOLUMES));

  function addVolumes() {
    const count = Number(volumeCount) || 0;
    if (!count) return;
    set({ items: [...items, ...Array.from({ length: count }, (_, index) => newItem(items.length + index + 1))] });
    setAddingVolumes(false);
    setVolumeCount(1);
  }

  async function handleSave() {
    if (busyImages) return;
    if (!draft.title.trim()) {
      setError("Dê um título à obra.");
      return;
    }

    setSaving(true);
    setError("");

    const year = Number(draft.yearText);
    const { authorsText, yearText, isNew, ...rest } = draft;
    void yearText;

    try {
      await onSave({
        libraryId,
        isNew: Boolean(isNew),
        comic: {
          ...rest,
          title: draft.title.trim(),
          authors: splitList(authorsText),
          year: Number.isInteger(year) && year > 0 ? year : null,
          read: hasItems ? readCount === items.length : Boolean(draft.read),
          owned: hasItems ? ownedCount === items.length : Boolean(draft.owned),
        },
        pendingCover,
        itemCovers: Object.fromEntries(
          Object.entries(itemCovers).filter(([id]) => items.some((item) => item.id === id)),
        ),
      });
    } catch (saveError) {
      setError(saveError.message || "Não foi possível salvar.");
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-10 desktop:max-w-none desktop:space-y-10">
      <fieldset
        disabled={saving}
        aria-busy={saving || undefined}
        className="min-w-0 space-y-5 transition-opacity disabled:pointer-events-none disabled:opacity-60 desktop:space-y-10"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:gap-4 desktop:gap-10">
          <div className="mx-auto w-36 shrink-0 sm:mx-0 desktop:w-40">
            <button
              type="button"
              aria-label={previewCover ? "Alterar capa" : "Escolher capa"}
              className="group relative block w-full"
              onClick={pickFile}
            >
              <BookCover title={draft.title || "Sem título"} coverUrl={previewCover} />
              {processing.has(COVER_KEY) && <ImageProcessing className="rounded-lg text-3xl" />}
              <span className="pointer-events-none absolute inset-0 hidden items-center justify-center rounded-lg bg-black/0 text-xs text-snow opacity-0 transition-all desktop:flex desktop:group-hover:bg-black/50 desktop:group-hover:opacity-100">
                Alterar capa
              </span>
              <span className="pointer-events-none absolute right-1.5 bottom-1.5 rounded-full bg-black/60 p-1.5 text-sm text-snow desktop:hidden">
                <PiImageBold />
              </span>
            </button>
            {previewCover && !processing.has(COVER_KEY) && (
              <button
                type="button"
                onClick={() => setPendingCover(coverSrc ? { type: "remove" } : null)}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-base-750 py-1.5 text-xs font-semibold text-red-300 transition-colors active:bg-base-600 desktop:mt-3 desktop:h-8 desktop:rounded-full desktop:bg-transparent desktop:py-0 desktop:text-sm desktop:font-normal desktop:text-olive-500 desktop:outline-none desktop:hover:bg-olive-900/60 desktop:hover:text-olive-100 desktop:focus-visible:outline-2 desktop:focus-visible:outline-offset-2 desktop:focus-visible:outline-olive-300"
              >
                <PiTrashBold /> Remover capa
              </button>
            )}
          </div>

          <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_6rem] content-start gap-3 sm:grid-cols-[minmax(0,1fr)_8rem] desktop:gap-x-8 desktop:gap-y-6">
            <Field label="Título" className="order-1 col-span-2 sm:order-0">
              <input
                value={draft.title}
                onChange={(event) => set({ title: event.target.value })}
                placeholder={hints.title}
                className={INPUT}
              />
            </Field>
            <Field label="Autores" className="order-2 col-span-2 sm:order-0 sm:col-span-1">
              <AutocompleteInput
                value={draft.authorsText}
                placeholder={hints.authors}
                onChange={(authorsText) => set({ authorsText })}
                options={suggestions.authors}
                multiple
                className={INPUT}
              />
            </Field>
            <Field label="Ano" className="order-5 sm:order-0">
              <input
                value={draft.yearText}
                inputMode="numeric"
                placeholder={hints.year}
                onChange={(event) => set({ yearText: event.target.value.replace(/\D/g, "").slice(0, 4) })}
                className={INPUT}
              />
            </Field>
            <Field label="Editora" className="order-3 col-span-2 sm:order-0 sm:col-span-1">
              <AutocompleteInput
                value={draft.publisher || ""}
                placeholder={hints.publisher}
                onChange={(publisher) => set({ publisher })}
                options={suggestions.publishers}
                className={INPUT}
              />
            </Field>
            <Field label="Categoria" className="order-4 sm:order-0">
              <AutocompleteInput
                value={draft.category || ""}
                placeholder={hints.category}
                onChange={(category) => set({ category })}
                options={suggestions.categories}
                className={INPUT}
              />
            </Field>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-base-700 p-3 sm:p-4 desktop:flex desktop:flex-wrap desktop:items-center desktop:gap-x-6 desktop:gap-y-3 desktop:space-y-0 desktop:rounded-none desktop:border-0 desktop:p-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-xs font-semibold text-olive-300 desktop:hidden">Nota</span>
            <StarRating
              value={draft.rating}
              onChange={(rating) => set({ rating })}
              size="text-2xl desktop:text-xl"
              onClass="text-amber-400 desktop:text-olive-200"
              className="desktop:gap-0.5"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap desktop:items-center desktop:gap-1">
            <FlagButton
              active={draft.favorite}
              onClick={() => set({ favorite: !draft.favorite })}
              onIcon={PiHeartFill}
              offIcon={PiHeart}
              activeClass="text-rose-400"
            >
              Favorito
            </FlagButton>
            <FlagButton
              active={allRead}
              onClick={() => (hasItems ? toggleAll("read") : set({ read: !draft.read }))}
              onIcon={PiCheckCircleFill}
              offIcon={PiCircle}
              activeClass="text-olive-300"
            >
              {hasItems ? `Lido (${readCount}/${items.length})` : "Lido"}
            </FlagButton>
            <FlagButton
              active={allOwned}
              onClick={() => (hasItems ? toggleAll("owned") : set({ owned: !draft.owned }))}
              onIcon={PiBooksFill}
              offIcon={PiBooks}
              activeClass="text-sky-300"
            >
              <span className="sm:hidden">{hasItems ? `Estante (${ownedCount}/${items.length})` : "Na estante"}</span>
              <span className="hidden sm:inline">
                {hasItems ? `Na estante (${ownedCount}/${items.length})` : "Tenho na estante"}
              </span>
            </FlagButton>
            <PagesInput
              value={hasItems ? itemPages : draft.pages}
              disabled={hasItems}
              onChange={(pages) => set({ pages })}
              className="w-full sm:w-36 desktop:hidden"
            />
          </div>
        </div>

        <Field label="Páginas" className="hidden desktop:block">
          <PagesInput
            value={hasItems ? itemPages : draft.pages}
            disabled={hasItems}
            onChange={(pages) => set({ pages })}
            placeholder={hints.pages}
          />
        </Field>

        {libraries.length > 1 && (
          <Field label="Biblioteca (pasta onde a estante é salva)">
            <select
              value={libraryId}
              disabled={!draft.isNew}
              onChange={(event) => setLibraryId(event.target.value)}
              className={INPUT}
            >
              {libraries.map((library) => (
                <option key={library.libraryId} value={library.libraryId}>
                  {library.name}
                </option>
              ))}
            </select>
          </Field>
        )}

        <Field label="Considerações">
          <textarea
            value={draft.notes || ""}
            rows={4}
            placeholder={hints.notes}
            onChange={(event) => set({ notes: event.target.value })}
            className={`${INPUT} resize-y`}
          />
        </Field>

        <section>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h3 className="flex-1 text-xs font-bold uppercase tracking-wider text-olive-400 desktop:text-base desktop:font-normal desktop:normal-case desktop:tracking-normal desktop:text-olive-200">
              Volumes ({items.length})
            </h3>
            {items.length > 1 && (
              <Button
                variant="ghost"
                onClick={() => set({ items: [...items].sort((a, b) => collator.compare(a.title, b.title)) })}
              >
                <PiSortAscendingLight /> Ordenar
              </Button>
            )}

            <button
              type="button"
              aria-label="Adicionar volumes"
              aria-expanded={addingVolumes}
              onClick={() => setAddingVolumes(!addingVolumes)}
              className={`rounded-full p-1.5 transition-colors active:bg-base-750 desktop:p-2 desktop:outline-none desktop:hover:bg-olive-900/60 desktop:hover:text-white desktop:focus-visible:outline-2 desktop:focus-visible:outline-offset-2 desktop:focus-visible:outline-olive-300 ${addingVolumes ? "text-olive-100 desktop:text-white" : "text-olive-300 desktop:text-olive-400"
                }`}
            >
              {
                !addingVolumes ? <PiPlus className="text-2xl desktop:text-xl" /> : <PiMinus className="text-2xl desktop:text-xl" />
              }
            </button>
          </div>

          {addingVolumes && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                addVolumes();
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") setAddingVolumes(false);
              }}
              className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-base-700 bg-base-850 p-3 animate-fade-in desktop:rounded-lg desktop:border-0 desktop:bg-olive-900/40 desktop:px-4"
            >
              <div className="flex items-center gap-1.5">
                <Button
                  variant="secondary"
                  aria-label="Menos um"
                  className="px-3!"
                  disabled={(Number(volumeCount) || 0) <= 1}
                  onClick={() => changeVolumeCount((Number(volumeCount) || 1) - 1)}
                >
                  <PiMinusBold />
                </Button>
                <input
                  aria-label="Quantidade de volumes"
                  value={volumeCount}
                  inputMode="numeric"
                  onChange={(event) => changeVolumeCount(event.target.value.replace(/\D/g, "").slice(0, 3))}
                  onBlur={() => !volumeCount && setVolumeCount(1)}
                  className={`${INPUT} w-16! text-center font-semibold`}
                />
                <Button
                  variant="secondary"
                  aria-label="Mais um"
                  className="px-3!"
                  disabled={(Number(volumeCount) || 0) >= MAX_NEW_VOLUMES}
                  onClick={() => changeVolumeCount((Number(volumeCount) || 0) + 1)}
                >
                  <PiPlusBold />
                </Button>
              </div>

              <span className="text-sm text-olive-300 desktop:text-olive-400">
                {Number(volumeCount) > 1
                  ? `Volumes ${items.length + 1} a ${items.length + Number(volumeCount)}`
                  : `Volume ${items.length + 1}`}
              </span>

              <div className="ml-auto flex gap-2">
                <Button variant="ghost" onClick={() => setAddingVolumes(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={!Number(volumeCount)}>
                  Adicionar
                </Button>
              </div>
            </form>
          )}

          <ol className="space-y-2 desktop:space-y-0 desktop:border-t desktop:border-olive-900">
            {items.map((item, index) => (
              <VolumeRow
                key={item.id}
                item={item}
                index={index}
                count={items.length}
                coverSrc={itemCoverPreview(item)}
                processingCover={processing.has(item.id)}
                onPickCover={() => pickItemCover(item)}
                onRemoveCover={itemCoverPreview(item) ? () => removeItemCover(item) : undefined}
                titlePlaceholder={hints.volume}
                onChange={(value) => setItem(index, value)}
                onMove={(delta) => moveItem(index, delta)}
                onRemove={() => set({ items: items.filter((other) => other !== item) })}
              />
            ))}
          </ol>
        </section>

      </fieldset>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex flex-wrap items-center gap-2 border-t border-base-700 pt-4 desktop:border-olive-900 desktop:pt-6">
        {onDelete &&
          !draft.isNew &&
          (confirmDelete ? (
            <>
              <span className="text-sm text-red-300 desktop:text-olive-300">Apagar da estante?</span>
              <Button variant="danger" disabled={saving} onClick={onDelete}>
                Apagar
              </Button>
              <Button variant="ghost" disabled={saving} onClick={() => setConfirmDelete(false)}>
                Não
              </Button>
            </>
          ) : (
            <Button variant="ghost" className="text-red-300 desktop:text-olive-400" disabled={saving} onClick={() => setConfirmDelete(true)}>
              <PiTrashBold /> Apagar
            </Button>
          ))}
        <div className="flex-1" />
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          Cancelar
        </Button>
        {busyImages && !saving && (
          <span className="text-xs text-olive-400 desktop:text-olive-500">Processando imagens…</span>
        )}
        <Button onClick={handleSave} loading={saving} disabled={busyImages}>
          {saving ? "Salvando" : "Salvar"}
        </Button>
      </div>

    </div>
  );
}

