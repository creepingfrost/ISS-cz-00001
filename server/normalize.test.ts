import test from "node:test";
import assert from "node:assert/strict";
import { normalizeRecord } from "./normalize.js";

const dumpUrl = "https://data.smlouvy.gov.cz/data/dump_2026_11.xml";

test("normalizuje základní metadata smlouvy", () => {
  const result = normalizeRecord({
    idSmlouvy: "12345",
    idVerze: "12345-1",
    cisloVerze: "1",
    predmet: "Dodávka kancelářského vybavení",
    casZverejneni: "2026-11-12T10:30:00+01:00",
    hodnotaVcetneDph: "121 000,50",
    hodnotaBezDph: "100000",
    mena: "CZK",
    platnyZaznam: "true"
  }, dumpUrl);

  assert.ok(result);
  assert.equal(result.recordId, "12345-1");
  assert.equal(result.contractId, "12345");
  assert.equal(result.versionNumber, 1);
  assert.equal(result.subject, "Dodávka kancelářského vybavení");
  assert.equal(result.valueCzk, 121000.5);
  assert.equal(result.valueWithoutVatCzk, 100000);
  assert.equal(result.validRecord, true);
  assert.equal(result.sourceDump, dumpUrl);
});

test("normalizuje smluvní strany a aliasy bez ohledu na velikost písmen", () => {
  const result = normalizeRecord({
    IDSmlouvy: "987",
    Predmet: "Servisní smlouva",
    SmluvniStrany: {
      SmluvniStrana: [
        { ICO: "12345678", Nazev: "Město Příklad", Role: "objednatel" },
        { ic: "87654321", firma: "Dodavatel a.s.", typStrany: "dodavatel" }
      ]
    }
  }, dumpUrl);

  assert.ok(result);
  assert.equal(result.parties.length, 2);
  assert.deepEqual(result.parties[0], {
    ico: "12345678",
    name: "Město Příklad",
    role: "objednatel"
  });
  assert.equal(result.parties[1].ico, "87654321");
  assert.equal(result.parties[1].name, "Dodavatel a.s.");
});

test("odmítne záznam bez identifikátoru smlouvy i verze", () => {
  assert.equal(normalizeRecord({ predmet: "Bez ID" }, dumpUrl), null);
});

test("použije identifikátor smlouvy jako recordId, pokud chybí ID verze", () => {
  const result = normalizeRecord({ id: "A/B 12", predmet: "Test" }, dumpUrl);
  assert.ok(result);
  assert.equal(result.recordId, "A/B 12");
  assert.equal(result.sourceUrl, "https://smlouvy.gov.cz/smlouva/A%2FB%2012");
});

test("neplatné číselné hodnoty převede na null a neznámou platnost ponechá null", () => {
  const result = normalizeRecord({
    idSmlouvy: "456",
    hodnotaVcetneDph: "neznámá",
    platnyZaznam: "možná"
  }, dumpUrl);

  assert.ok(result);
  assert.equal(result.valueCzk, null);
  assert.equal(result.validRecord, false);
});
