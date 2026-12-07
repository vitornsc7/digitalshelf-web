import { useMemo, useRef, useState } from "react";
import { PiArrowLeft } from "react-icons/pi";
import ComicEditor from "../components/shelf/ComicEditor";
import { useOneDrive } from "../lib/onedrive";
import { deleteComic, saveComic, useShelfImageUrls } from "../lib/store";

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
      <button
        type="button"
        onClick={onClose}
        disabled={saving}
        className="mb-6 flex items-center gap-2 text-sm text-olive-400 transition-colors hover:text-white disabled:pointer-events-none disabled:opacity-40"
      >
        <PiArrowLeft /> Voltar à estante
      </button>
      <h1 className="mb-8 text-xl font-semibold text-white">{comic.isNew ? "Nova obra" : "Editar obra"}</h1>

      <ComicEditor
        key={comic.id}
        comic={comic}
        libraries={libraries}
        libraryId={libraryId}
        coverSrc={coverUrls[COVER_KEY] || null}
        volumeCoverSrc={(item) => coverUrls[item.id] || null}
        onPickCoverFile={pickCoverFile}
        onSave={async ({ comic: data, pendingCover, itemCovers }) => {
          await saveComic(data, pendingCover, itemCovers);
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
