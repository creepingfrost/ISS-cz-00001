export type Party = { ico: string | null; name: string; role: string | null };
export type NormalizedContract = {
  recordId: string; contractId: string; versionId: string | null; versionNumber: number | null;
  validRecord: boolean | null; publishedAt: string | null; signedAt: string | null;
  subject: string; valueCzk: number | null; valueWithoutVatCzk: number | null;
  currency: string | null; sourceUrl: string; sourceDump: string; sourceHash: string | null;
  parties: Party[]; raw: unknown;
};
const clean = (v: unknown): string | null => {
  if (v === null || v === undefined) return null;
  if (typeof v === "object") return null;
  const s = String(v).trim();
  return s.length ? s : null;
};
const find = (o: any, names: string[]): unknown => {
  if (!o || typeof o !== "object") return undefined;
  const aliases = new Set(names.map(name => name.toLowerCase()));
  for (const [k,v] of Object.entries(o)) if (aliases.has(k.toLowerCase())) return v;
  return undefined;
};
const scalar = (o:any,names:string[]) => {
  const v=find(o,names);
  if (Array.isArray(v)) return v[0];
  if (v && typeof v === "object") return find(v,["#text","value","hodnota"]);
  return v;
};
const num = (v:unknown):number|null => {
  const s=clean(v)?.replace(/\s/g,"").replace(",",".");
  if (!s) return null;
  const n=Number(s);
  return Number.isFinite(n) ? n : null;
};
const children = (v:any):any[] => v == null ? [] : Array.isArray(v) ? v : [v];

export function normalizeRecord(raw:any, dumpUrl:string):NormalizedContract|null {
  const contractId=clean(scalar(raw,["idsmlouvy","idSmlouvy","id_smlouvy","id"])) ;
  const versionId=clean(scalar(raw,["idverze","idVerze","id_verze"]));
  if (!contractId && !versionId) return null;
  const recordId=versionId ?? contractId!;
  const subject=clean(scalar(raw,["predmet","predmetSmlouvy","nazev","oznaceniSmlouvy"])) ?? "(bez předmětu)";
  const partiesRaw=find(raw,["smluvnistrany","smluvniStrany","strany","smluvni_strany"]);
  const partyNodes=children(partiesRaw && typeof partiesRaw==="object" ? find(partiesRaw,["smluvnistrana","strana","subjekt"]) ?? partiesRaw : partiesRaw);
  const parties:Party[]=partyNodes.map((p:any)=>({
    ico:clean(scalar(p,["ico","ic"])),
    name:clean(scalar(p,["nazev","jmeno","obchodniFirma","firma"])) ?? "Neznámá smluvní strana",
    role:clean(scalar(p,["platicPrijemce","role","typStrany"]))
  }));
  const valid=clean(scalar(raw,["platnyZaznam","platny_zaznam"]));
  return {
    recordId, contractId:contractId ?? recordId, versionId,
    versionNumber:num(scalar(raw,["cisloVerze","verze"])),
    validRecord:valid===null?null:["1","true","ano"].includes(valid.toLowerCase()),
    publishedAt:clean(scalar(raw,["casZverejneni","datumZverejneni","zverejneno"])),
    signedAt:clean(scalar(raw,["datumUzavreni","datumPodpisu"])),
    subject,
    valueCzk:num(scalar(raw,["hodnotaVcetneDph","hodnotaVCetneDph","cena","hodnota"])),
    valueWithoutVatCzk:num(scalar(raw,["hodnotaBezDph","hodnotaBezDPH"])),
    currency:clean(scalar(raw,["mena","menaHodnoty","kodMeny"])),
    sourceUrl:clean(scalar(raw,["odkaz","url"])) ?? `https://smlouvy.gov.cz/smlouva/${encodeURIComponent(recordId)}`,
    sourceDump:dumpUrl,
    sourceHash:clean(scalar(raw,["hash","kontrolniHash"])),
    parties, raw
  };
}
