# ISS-CZ — Datový model

## Zdroj
Oficiální otevřená data Registru smluv: https://smlouvy.gov.cz/stranka/otevrena-data

Exporty jsou měsíční XML dumpy. Index `index.xml` uvádí URL, hash, velikost, čas generování a informaci, zda je měsíc uzavřen. Aktuální měsíc se průběžně regeneruje. Zpětné modifikace a znepřístupnění se mohou projevit i ve starších dumpech.

## Entity

### contracts
- `record_id`: primární klíč verze záznamu.
- `contract_id`: stabilní identifikátor smlouvy.
- `version_id`, `version_number`: identifikace verze.
- `valid_record`: platnost verze podle zdroje.
- `subject`, `signed_at`, `published_at`.
- `value_czk`, `value_without_vat_czk`, `currency`.
- `source_url`, `source_dump`, `source_hash`.
- `raw_json`: zachování původního XML záznamu převedeného do JSON.
- `imported_at`: čas importu.

### contract_parties
- `record_id`: vazba na konkrétní verzi smlouvy.
- `ico`, `name`, `role`.

### organizations
Připravená tabulka pro budoucí normalizované profily organizací. V první iteraci se organizace odvozují z účastníků smluv.

### import_runs
Evidence importních běhů, zdrojového dumpu, počtu záznamů, času a výsledku.

## Integrita a ochrana údajů
- Import je omezen na HTTPS host `data.smlouvy.gov.cz`.
- Dumpy jsou zpracovávány streamově, bez načtení celého XML do paměti.
- Upsert podle ID verze zajišťuje opakovatelnost importu.
- Původní metadata a zdrojový dump se uchovávají pro audit.
- Znepřístupnění ve zdroji musí být při synchronizaci promítnuto do lokálního indexu. Zatím je potřeba pravidelně znovu zpracovat dotčené měsíční dumpy; automatické mazání záznamů podle nepřítomnosti v jednom dumpu není povoleno.
- Metadata mohou obsahovat osobní údaje. Provozovatel musí řešit GDPR, omezení přístupu a mazání znepřístupněných záznamů.

## Omezení prototypu
Mapování XML polí je tolerantní k názvům elementů, ale před produkčním importem musí být ověřeno proti aktuálnímu XSD a vzorku dumpu. V současné verzi se nepřenášejí binární přílohy.
