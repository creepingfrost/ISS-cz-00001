# Architecture — ISS-CZ

Stav: prototypová fáze.

## Aktuální stav
Repozitář obsahuje frontendový základ React + TypeScript + Vite. Backend, databáze, importní pipeline a veřejné datové konektory zatím nejsou implementovány.

## Zamýšlený datový tok
Veřejné exporty Registru smluv → bezpečné stažení a ověření integrity → XML validace a normalizace → PostgreSQL → vyhledávací API → webová aplikace ISS-CZ.

## Zásady
- Read-only vůči oficiálnímu zdroji.
- Ukládat původ, čas získání a identifikátor importní dávky.
- Ošetřit opravy a znepřístupnění údajů.
- Neimportovat přílohy v první fázi.
- Oddělit veřejná data, interní provozní metadata a uživatelská data.
- Žádná synchronizace ani statistika se nesmí označit za úspěšnou bez ověřeného výsledku.

## Navazující kroky
1. Ověřit aktuální datové exporty a jejich podmínky.
2. Popsat datový slovník.
3. Navrhnout idempotentní importní pipeline.
4. Navrhnout relační model a indexy.
5. Definovat read-only API kontrakt.
6. Doplnit testy parseru, deduplikace a oprav dat.
