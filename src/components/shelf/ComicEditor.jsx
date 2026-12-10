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
import ImageProcessing, { UPLOAD_IMAGE, UPLOAD_PENDING, UploadSpinner } from "./ImageProcessing";
import PagesInput from "./PagesInput";
import { INPUT } from "./styles";
import VolumeRow from "./VolumeRow";

function Field({ label, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-0.5 block text-sm text-olive-600">
        {label}
      </span>
      {children}
    </label>
  );
}

function FlagButton({ active, onClick, onIcon: On, offIcon: Off, children, disabled }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`touch-ui flex h-9 items-center gap-2 rounded-full px-4 text-sm whitespace-nowrap transition-colors disabled:opacity-60 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300 desktop:h-8 ${active
        ? "bg-olive-100 text-base-950"
        : "bg-olive-900/60 text-olive-300 active:bg-olive-800 desktop:bg-transparent desktop:text-olive-400 desktop:hover:bg-olive-900/60 desktop:hover:text-olive-100"
        }`}
    >
      {active ? <On className="text-base" /> : <Off className="text-base" />}
      {children}
    </button>
  );
}

const COVER_KEY = "__cover__";

const NO_SUGGESTIONS = { authors: [], publishers: [], categories: [] };

const HINTS = {
  title: "Obrigatório",
  authors: "Separe com vírgulas",
  year: "Opcional",
  publisher: "Opcional",
  category: "Opcional",
  notes: "Opcional",
  pages: "Opcional",
  volume: "Título",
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
  suggestions = NO_SUGGESTIONS,
}) {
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
  const [uploads, setUploads] = useState({});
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
        onCoverProgress: (key, status) => setUploads((current) => ({ ...current, [key]: status })),
        itemCovers: Object.fromEntries(
          Object.entries(itemCovers).filter(([id]) => items.some((item) => item.id === id)),
        ),
      });
    } catch (saveError) {
      setError(saveError.message || "Não foi possível salvar.");
      setUploads({});
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-10 desktop:max-w-none desktop:space-y-10">
      <fieldset
        disabled={saving}
        aria-busy={saving || undefined}
        className="min-w-0 space-y-8 transition-opacity disabled:pointer-events-none disabled:opacity-60 desktop:space-y-10"
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:gap-8 desktop:gap-10">
          <div className="mx-auto w-36 shrink-0 sm:mx-0 desktop:w-40">
            <button
              type="button"
              aria-label={previewCover ? "Alterar capa" : "Escolher capa"}
              className="group relative block w-full"
              onClick={pickFile}
            >
              <div className={`${UPLOAD_IMAGE} ${uploads[COVER_KEY] && uploads[COVER_KEY] !== "done" ? UPLOAD_PENDING : ""}`}>
                <BookCover title={draft.title || "Sem título"} coverUrl={previewCover} />
              </div>
              {uploads[COVER_KEY] === "uploading" && <UploadSpinner className="rounded-lg text-2xl" />}
              {processing.has(COVER_KEY) && <ImageProcessing className="rounded-lg text-3xl" />}
              <span className="pointer-events-none absolute inset-0 hidden items-center justify-center rounded-lg bg-black/0 text-xs text-snow opacity-0 transition-all desktop:flex desktop:group-hover:bg-black/50 desktop:group-hover:opacity-100">
                Alterar capa
              </span>
              <span className="pointer-events-none absolute right-1.5 bottom-1.5 rounded-full bg-black/50 p-1.5 text-sm text-snow desktop:hidden">
                <PiImageBold />
              </span>
            </button>
            {previewCover && !processing.has(COVER_KEY) && (
              <button
                type="button"
                onClick={() => setPendingCover(coverSrc ? { type: "remove" } : null)}
                className="touch-ui mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-full text-sm text-olive-500 transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300 active:bg-olive-900/60 desktop:h-8 desktop:hover:bg-olive-900/60 desktop:hover:text-olive-100"
              >
                <PiTrashBold /> Remover capa
              </button>
            )}
          </div>

          <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_6rem] content-start gap-x-6 gap-y-5 sm:grid-cols-[minmax(0,1fr)_8rem] desktop:gap-x-8 desktop:gap-y-6">
            <Field label="Título" className="order-1 col-span-2 sm:order-0">
              <input
                value={draft.title}
                onChange={(event) => set({ title: event.target.value })}
                placeholder={HINTS.title}
                className={INPUT}
              />
            </Field>
            <Field label="Autores" className="order-2 col-span-2 sm:order-0 sm:col-span-1">
              <AutocompleteInput
                value={draft.authorsText}
                placeholder={HINTS.authors}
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
                placeholder={HINTS.year}
                onChange={(event) => set({ yearText: event.target.value.replace(/\D/g, "").slice(0, 4) })}
                className={INPUT}
              />
            </Field>
            <Field label="Editora" className="order-3 col-span-2 sm:order-0 sm:col-span-1">
              <AutocompleteInput
                value={draft.publisher || ""}
                placeholder={HINTS.publisher}
                onChange={(publisher) => set({ publisher })}
                options={suggestions.publishers}
                className={INPUT}
              />
            </Field>
            <Field label="Categoria" className="order-4 sm:order-0">
              <AutocompleteInput
                value={draft.category || ""}
                placeholder={HINTS.category}
                onChange={(category) => set({ category })}
                options={suggestions.categories}
                className={INPUT}
              />
            </Field>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 desktop:gap-x-1">
          <div className="flex items-center">
            <StarRating
              value={draft.rating}
              onChange={(rating) => set({ rating })}
              size="text-2xl desktop:text-xl"
              onClass="text-olive-200"
              className="desktop:gap-0.5"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 desktop:gap-1">
            <FlagButton
              active={draft.favorite}
              onClick={() => set({ favorite: !draft.favorite })}
              onIcon={PiHeartFill}
              offIcon={PiHeart}
            >
              Favorito
            </FlagButton>
            <FlagButton
              active={allRead}
              onClick={() => (hasItems ? toggleAll("read") : set({ read: !draft.read }))}
              onIcon={PiCheckCircleFill}
              offIcon={PiCircle}
            >
              {hasItems ? `Lido (${readCount}/${items.length})` : "Lido"}
            </FlagButton>
            <FlagButton
              active={allOwned}
              onClick={() => (hasItems ? toggleAll("owned") : set({ owned: !draft.owned }))}
              onIcon={PiBooksFill}
              offIcon={PiBooks}
            >
              <span className="sm:hidden">{hasItems ? `Estante (${ownedCount}/${items.length})` : "Na estante"}</span>
              <span className="hidden sm:inline">
                {hasItems ? `Na estante (${ownedCount}/${items.length})` : "Tenho na estante"}
              </span>
            </FlagButton>
          </div>
        </div>

        <Field label="Páginas">
          <PagesInput
            value={hasItems ? itemPages : draft.pages}
            disabled={hasItems}
            onChange={(pages) => set({ pages })}
            placeholder={HINTS.pages}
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
            placeholder={HINTS.notes}
            onChange={(event) => set({ notes: event.target.value })}
            className={`${INPUT} resize-y`}
          />
        </Field>

        <section>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h3 className="flex-1 text-base text-olive-200">
              Volumes ({items.length})
            </h3>
            {items.length > 1 && (
              <Button small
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
              className={`touch-ui -mr-2.5 flex size-11 items-center justify-center rounded-full transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300 active:bg-olive-900/60 desktop:mr-0 desktop:size-9 desktop:hover:bg-olive-900/60 desktop:hover:text-white ${addingVolumes ? "text-white" : "text-olive-400"
                }`}
            >
              {
                !addingVolumes ? <PiPlus className="text-[22px] desktop:text-xl" /> : <PiMinus className="text-[22px] desktop:text-xl" />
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
              className="mb-3 flex flex-wrap items-center gap-3 rounded-lg bg-olive-900/40 px-4 py-3 animate-fade-in"
            >
              <div className="flex items-center gap-1.5">
                <Button small
                  variant="secondary"
                  aria-label="Menos um"
                  className="w-9 px-0! desktop:w-8"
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
                  className={`${INPUT} w-14! text-center`}
                />
                <Button small
                  variant="secondary"
                  aria-label="Mais um"
                  className="w-9 px-0! desktop:w-8"
                  disabled={(Number(volumeCount) || 0) >= MAX_NEW_VOLUMES}
                  onClick={() => changeVolumeCount((Number(volumeCount) || 0) + 1)}
                >
                  <PiPlusBold />
                </Button>
              </div>

              <span className="text-sm text-olive-400">
                {Number(volumeCount) > 1
                  ? `Volumes ${items.length + 1} a ${items.length + Number(volumeCount)}`
                  : `Volume ${items.length + 1}`}
              </span>

              <div className="ml-auto flex gap-2">
                <Button small variant="ghost" onClick={() => setAddingVolumes(false)}>
                  Cancelar
                </Button>
                <Button small type="submit" disabled={!Number(volumeCount)}>
                  Adicionar
                </Button>
              </div>
            </form>
          )}

          <ol className="border-t border-olive-900">
            {items.map((item, index) => (
              <VolumeRow
                key={item.id}
                item={item}
                index={index}
                count={items.length}
                coverSrc={itemCoverPreview(item)}
                processingCover={processing.has(item.id)}
                uploadState={uploads[item.id]}
                onPickCover={() => pickItemCover(item)}
                onRemoveCover={itemCoverPreview(item) ? () => removeItemCover(item) : undefined}
                titlePlaceholder={HINTS.volume}
                onChange={(value) => setItem(index, value)}
                onMove={(delta) => moveItem(index, delta)}
                onRemove={() => set({ items: items.filter((other) => other !== item) })}
              />
            ))}
          </ol>
        </section>

      </fieldset>

      {error && <p className="text-sm text-olive-300">{error}</p>}

      <div className="flex flex-wrap items-center gap-2">
        {onDelete &&
          !draft.isNew &&
          (confirmDelete ? (
            <>
              <span className="text-sm text-olive-300">Apagar da estante?</span>
              <Button small variant="danger" disabled={saving} onClick={onDelete}>
                Apagar
              </Button>
              <Button small variant="ghost" disabled={saving} onClick={() => setConfirmDelete(false)}>
                Não
              </Button>
            </>
          ) : (
            <Button small variant="ghost" className="-ml-3 desktop:ml-0" disabled={saving} onClick={() => setConfirmDelete(true)}>
              <PiTrashBold /> Apagar
            </Button>
          ))}
        <div className="flex-1" />
        <Button small variant="secondary" onClick={onCancel} disabled={saving}>
          Cancelar
        </Button>
        {busyImages && !saving && (
          <span className="text-sm text-olive-500">Processando imagens…</span>
        )}
        <Button small onClick={handleSave} loading={saving} disabled={busyImages}>
          {saving ? "Salvando" : "Salvar"}
        </Button>
      </div>

    </div>
  );
}

