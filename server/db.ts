import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dbPath = resolve(process.env.ISS_CZ_DB ?? "./data/iss-cz.sqlite");
mkdirSync(dirname(dbPath), { recursive: true });
export const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(`
CREATE TABLE IF NOT EXISTS organizations (
  ico TEXT PRIMARY KEY CHECK(length(ico) = 8),
  name TEXT NOT NULL,
  data_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS contracts (
  record_id TEXT PRIMARY KEY, contract_id TEXT NOT NULL, version_id TEXT,
  version_number INTEGER, valid_record INTEGER, published_at TEXT, signed_at TEXT,
  subject TEXT NOT NULL DEFAULT '', value_czk REAL, value_without_vat_czk REAL,
  currency TEXT, source_url TEXT NOT NULL, source_dump TEXT NOT NULL,
  source_hash TEXT, raw_json TEXT NOT NULL, imported_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contracts_published ON contracts(published_at);
CREATE INDEX IF NOT EXISTS idx_contracts_value ON contracts(value_czk);
CREATE INDEX IF NOT EXISTS idx_contracts_subject ON contracts(subject);
CREATE INDEX IF NOT EXISTS idx_contracts_contract_id ON contracts(contract_id);
CREATE TABLE IF NOT EXISTS contract_parties (
  record_id TEXT NOT NULL REFERENCES contracts(record_id) ON DELETE CASCADE,
  ico TEXT, name TEXT NOT NULL, role TEXT, PRIMARY KEY(record_id, name, role)
);
CREATE INDEX IF NOT EXISTS idx_parties_ico ON contract_parties(ico);
CREATE INDEX IF NOT EXISTS idx_parties_name ON contract_parties(name);
CREATE TABLE IF NOT EXISTS import_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, dump_url TEXT NOT NULL, status TEXT NOT NULL,
  records_seen INTEGER NOT NULL DEFAULT 0, records_imported INTEGER NOT NULL DEFAULT 0,
  started_at TEXT NOT NULL, finished_at TEXT, error TEXT
);
`);
