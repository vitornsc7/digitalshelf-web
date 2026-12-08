import { writeFileSync } from "fs";
import { resolve } from "path";

let seed = 20261207;
const random = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = (list) => list[Math.floor(random() * list.length)];
const chance = (value) => random() < value;
const id = () =>
  "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, () => Math.floor(random() * 16).toString(16));

const AUTHORS = [
  "Ana Lúcia Prado", "Akira Tanabe", "Bruno Salles", "Beatriz Moura", "Carla Nogueira", "César Andrade",
  "Diego Fontana", "Dora Matsuda", "Elisa Ramos", "Érico Valente", "Fábio Kenji", "Fernanda Luz",
  "Gustavo Brandão", "Helena Quintas", "Hiro Sakamoto", "Igor Mendes", "Íris Castilho", "João Pedreira",
  "Júlia Okabe", "Kaito Mori", "Karen Duarte", "Lucas Ferraz", "Lívia Amaral", "Marina Torres",
  "Mateus Cordeiro", "Nina Hayashi", "Otávio Lins", "Olga Serrano", "Paulo Vieira", "Patrícia Leme",
  "Quentin Ribas", "Rafael Ito", "Renata Coelho", "Sofia Barreto", "Satoshi Endo", "Tiago Moreira",
  "Úrsula Bastos", "Vera Sampaio", "Vitor Hugo Lago", "Wagner Pinto", "Xavier Duprat", "Yuki Nakamura",
  "Yara Peçanha", "Zeca Martins", "Zoe Albuquerque", "3 Irmãos Estúdio",
];
const PUBLISHERS = ["Aurora", "Pedra Azul", "Nanquim Norte", "Selo Vento", "Casa Lume", "Kodama"];
const CATEGORIES = ["Mangá", "Quadrinho", "Livro", "HQ", "Graphic novel"];
const WORDS_A = ["Crônicas", "Ecos", "Lâminas", "Jardim", "Cidade", "Rota", "Sombras", "Memórias", "Maré", "Fronteira", "Relíquias", "Noites"];
const WORDS_B = ["do Norte", "de Cinza", "sem Nome", "de Vidro", "do Último Verão", "da Serra", "Partidas", "de Papel", "do Farol", "Esquecidas", "do Vento", "de Ferro"];

const used = new Set();
function title() {
  for (;;) {
    const value = `${pick(WORDS_A)} ${pick(WORDS_B)}`;
    if (!used.has(value)) {
      used.add(value);
      return value;
    }
  }
}

const now = Date.now();
const comics = [];

for (let index = 0; index < 140; index++) {
  const series = chance(0.55);
  const volumeCount = series ? 2 + Math.floor(random() * 28) : 0;
  const readUntil = Math.floor(random() * (volumeCount + 1) * (chance(0.4) ? 1 : 0.6));
  const ownedUntil = chance(0.5) ? volumeCount : Math.floor(random() * (volumeCount + 1));
  const authorCount = chance(0.1) ? 2 : chance(0.05) ? 0 : 1;
  const authors = Array.from({ length: authorCount }, () => pick(AUTHORS)).filter(
    (author, position, list) => list.indexOf(author) === position,
  );
  const createdAt = now - Math.floor(random() * 400) * 86_400_000;

  comics.push({
    id: id(),
    title: title(),
    authors,
    publisher: chance(0.85) ? pick(PUBLISHERS) : "",
    category: chance(0.9) ? pick(CATEGORIES) : "",
    year: chance(0.8) ? 1975 + Math.floor(random() * 51) : null,
    notes: chance(0.3) ? "Obra fictícia criada para testes locais." : "",
    rating: chance(0.6) ? Math.ceil(random() * 10) / 2 : null,
    favorite: chance(0.15),
    owned: !series && chance(0.6),
    read: !series && chance(0.5),
    pages: series ? null : chance(0.7) ? 80 + Math.floor(random() * 700) : null,
    cover: null,
    items: Array.from({ length: volumeCount }, (_, volume) => ({
      id: id(),
      title: `Volume ${volume + 1}`,
      pages: chance(0.7) ? 150 + Math.floor(random() * 120) : null,
      read: volume < readUntil,
      owned: volume < ownedUntil,
      cover: null,
    })),
    createdAt,
    updatedAt: createdAt,
  });
}

const shelf = {
  app: "DigitalShelf",
  version: 1,
  libraryId: "mock-library",
  updatedAt: now,
  comics,
};

const target = resolve(import.meta.dirname, "../src/dev/estante.json");
writeFileSync(target, `${JSON.stringify(shelf, null, 2)}\n`);
console.log(`${comics.length} obras de teste em src/dev/estante.json`);
