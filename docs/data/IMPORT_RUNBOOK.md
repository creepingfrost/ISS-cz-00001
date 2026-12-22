# Import Runbook

## Zdrojové schéma
- Index: https://data.smlouvy.gov.cz/index.xml
- Měsíční dumpy: `dump_<YYYY>_<MM>.xml`
- Oficiální popis: https://smlouvy.gov.cz/stranka/otevrena-data

## Lokální spuštění
1. `npm install`
2. `npm run import:latest` (vyžaduje síťový přístup k oficiálnímu zdroji)
3. `npm run api`
4. `npm run dev`

Import je CLI úloha a API import endpoint je z bezpečnostních důvodů vypnutý, dokud není výslovně nastaveno `ISS_CZ_ENABLE_IMPORT=true`.

## Bezpečnostní opatření
- Pouze HTTPS host data.smlouvy.gov.cz.
- Limit jednoho dumpu 2 GB.
- Nepřebírat externí URL z XML záznamů pro automatické stahování příloh.
- Importní endpoint nevystavovat do veřejné sítě.
- Ověřit hash dumpu proti index.xml před nasazením do produkce.
- Před pravidelným provozem implementovat reconciliaci znepřístupněných záznamů.

## Důležité
Importní parser a mapování metadat jsou prototypové a musí projít ověřením proti aktuálním XSD. Neoznačovat import jako produkčně ověřený bez integračního testu.
