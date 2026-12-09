
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";

// Tworzenie folderu na baze danych
const folder = path.join(process.cwd(), "data");
mkdirSync(folder, { recursive: true });

// Polaczenie z baza SQLite

const sciezkaBazy = process.env.DATABASE_PATH
  ? path.resolve(process.cwd(), process.env.DATABASE_PATH)
  : path.join(folder, "osp.db");

mkdirSync(path.dirname(sciezkaBazy), { recursive: true });

const db = new DatabaseSync(sciezkaBazy);


// Tworzenie tabeli sprzetu OSP
db.exec(`
  CREATE TABLE IF NOT EXISTS sprzet (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nazwa TEXT NOT NULL,
    kategoria TEXT NOT NULL,
    numer_ewidencyjny TEXT NOT NULL UNIQUE,
    numer_seryjny TEXT,
    lokalizacja TEXT NOT NULL,
    stan TEXT NOT NULL DEFAULT 'sprawny'
      CHECK (stan IN ('sprawny', 'uszkodzony', 'wycofany')),
    data_przegladu TEXT,
    uwagi TEXT,
    data_dodania TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

 // Dodanie obslugi archiwizacji sprzetu

const kolumnySprzetu = db
  .prepare("PRAGMA table_info(sprzet)")
  .all()
  .map((kolumna) => String(kolumna.name));

if (!kolumnySprzetu.includes("zarchiwizowany")) {
  db.exec(`
    ALTER TABLE sprzet
    ADD COLUMN zarchiwizowany INTEGER NOT NULL DEFAULT 0
  `);
}

if (!kolumnySprzetu.includes("data_archiwizacji")) {
  db.exec(`
    ALTER TABLE sprzet
    ADD COLUMN data_archiwizacji TEXT
  `);
}

if (!kolumnySprzetu.includes("powod_archiwizacji")) {
  db.exec(`
    ALTER TABLE sprzet
    ADD COLUMN powod_archiwizacji TEXT
  `);
}

export default db;
