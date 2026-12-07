
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";

// Tworzenie folderu na baze danych
const folder = path.join(process.cwd(), "data");
mkdirSync(folder, { recursive: true });

// Polaczenie z baza SQLite
const db = new DatabaseSync(path.join(folder, "osp.db"));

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

export default db;
