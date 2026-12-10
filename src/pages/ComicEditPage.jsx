import { useMemo, useRef, useState } from "react";
import { PiArrowLeft } from "react-icons/pi";
import ComicEditor from "../components/shelf/ComicEditor";
import { useOneDrive } from "../lib/onedrive";
import { collectSuggestions } from "../lib/shelf";
import { deleteComic, saveComic, useShelf, useShelfImageUrls } from "../lib/store";

const COVER_MAX_WIDTH = 500;
const COVER_MAX_HEIGHT = 600;
const COVER_KEY = "__comic__";

async function resizeCover(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, COVER_MAX_WIDTH / bitmap.width, COVER_MAX_HEIGHT / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Imagem inválida."))), "image/jpeg", 0.88),
  );
}

export default function ComicEditPage({ comic, onClose }) {
  const { root } = useOneDrive();
  const { shelf } = useShelf();
  const suggestions = useMemo(() => collectSuggestions([shelf]), [shelf]);
  const inputRef = useRef(null);
  const pickResolver = useRef(null);
  const [saving, setSaving] = useState(false);

  const libraryId = root?.libraryId || "onedrive";
  const libraries = [{ libraryId, name: root?.name || "OneDrive" }];

  const covers = useMemo(
    () => ({
      [COVER_KEY]: comic.cover,
      ...Object.fromEntries(comic.items.map((item) => [item.id, item.cover])),
    }),
    [comic],
  );
  const coverUrls = useShelfImageUrls(covers);

  const pickCoverFile = (onProcessing) =>
    new Promise((resolve) => {
      pickResolver.current?.resolve(null);
      pickResolver.current = { resolve, onProcessing };
      inputRef.current.value = "";
      inputRef.current.click();
    });

  async function handleCoverInput(event) {
    const file = event.target.files?.[0];
    const { resolve, onProcessing } = pickResolver.current || {};
    pickResolver.current = null;
    if (!resolve) return;
    if (!file) {
      resolve(null);
      return;
    }

    onProcessing?.();
    try {
      const blob = await resizeCover(file);
      resolve({ previewUrl: URL.createObjectURL(blob), data: blob });
    } catch {
      window.alert("Não foi possível abrir a imagem.");
      resolve(null);
    }
  }

  function handleCancelPick() {
    pickResolver.current?.resolve(null);
    pickResolver.current = null;
  }

  return (
    <div>
      <header className="mb-8 flex h-11 items-center gap-1 desktop:mb-10 desktop:h-10 desktop:gap-2">
        <button
          type="button"
          aria-label="Voltar à estante"
          onClick={onClose}
          disabled={saving}
          className="-ml-2.5 flex size-11 items-center justify-center rounded-full text-[22px] text-olive-300 outline-none transition-colors active:bg-base-750 disabled:pointer-events-none disabled:opacity-40 desktop:-ml-2 desktop:size-10 desktop:text-olive-400 desktop:hover:bg-olive-900/60 desktop:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-300"
        >
          <PiArrowLeft />
        </button>
        <h1 className="text-2xl font-light tracking-tight text-white">{comic.isNew ? "Nova obra" : "Editar obra"}</h1>
      </header>

      <ComicEditor
        key={comic.id}
        comic={comic}
        suggestions={suggestions}
        libraries={libraries}
        libraryId={libraryId}
        coverSrc={coverUrls[COVER_KEY] || null}
        volumeCoverSrc={(item) => coverUrls[item.id] || null}
        onPickCoverFile={pickCoverFile}
        onSave={async ({ comic: data, pendingCover, itemCovers, onCoverProgress }) => {
          await saveComic(data, pendingCover, itemCovers, { onProgress: onCoverProgress });
          onClose();
        }}
        onDelete={
          comic.isNew
            ? undefined
            : async () => {
              await deleteComic(comic.id);
              onClose();
            }
        }
        onCancel={onClose}
        onSavingChange={setSaving}
      />

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleCoverInput}
        onCancel={handleCancelPick}
      />
    </div>
  );
}
