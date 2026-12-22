# Homepage Specification

Stav: PROTOTYP · Primární publikum: veřejnost, analytici, výzkumníci.

## Cíl
Umožnit návštěvníkovi rychle pochopit účel platformy, vyhledat veřejnou smlouvu nebo organizaci a ověřit původ dat.

## Struktura
1. Globální hlavička s wordmarkem, označením PROTOTYP a vyhledáváním.
2. Úvodní blok s vysvětlením služby.
3. Stavové metriky skutečně importovaných dat.
4. Vstupy do sekcí Smlouvy, Organizace, Analytika a Otevřená data.
5. Vysvětlení původu dat a omezení prototypu.
6. Patička s právním vymezením.

## Data
Dokud neexistuje ověřený import, metriky zobrazují pomlčku a vysvětlení „Čeká na první import dat“. Nesmí se použít fiktivní počty ani hodnoty.

## Interakce
- Vyhledávací pole přijímá text, ale zatím není připojeno k backendu.
- Navigace přepíná aktivní sekci pouze jako prototypová interakce.
- Akční tlačítka nesmí předstírat dokončené vyhledávání nebo načtení dat.
- Chybějící backend musí být zřetelně komunikován.

## Responzivita
Desktop používá sidebar. Mobilní layout je jednosloupcový; mobilní navigační menu musí být funkční před vydáním.
