export const FORMAT_LABELS = {
  pdf: "PDF",
  epub: "EPUB",
  cbz: "CBZ",
  cbr: "CBR",
  cb7: "CB7",
  mobi: "MOBI",
};

export const collator = new Intl.Collator("pt-BR", {
  numeric: true,
  sensitivity: "base",
});
