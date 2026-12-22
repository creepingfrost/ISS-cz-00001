import { createHash } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { SaxesParser } from "saxes";
import { db } from "./db.js";
import { normalizeRecord } from "./normalize.js";

const BASE="https://data.smlouvy.gov.cz/";
const MAX_BYTES=2_000_000_000;
const now=()=>new Date().toISOString();
const text=(node:any):string => node && typeof node== "object" ? String(node["#text"] ?? "") : String(node ?? "");
function elementToObject(node:any):any {
  if (node.children.length===0) return node.text.trim();
  const out:any={...node.attrs};
  for (const child of node.children) {
    const value=elementToObject(child);
    if (out[child.name]===undefined) out[child.name]=value;
    else if (Array.isArray(out[child.name])) out[child.name].push(value);
    else out[child.name]=[out[child.name],value];
  }
  if (node.text.trim()) out["#text"]=node.text.trim();
  return out;
}
async function streamRecords(url:string,onRecord:(r:any)=>Promise<void>) {
  const response=await fetch(url,{headers:{"user-agent":"ISS-CZ-prototype/0.1 (public open-data research)"}});
  if (!response.ok || !response.body) throw new Error(`Stažení selhalo: HTTP ${response.status}`);
  const declared=Number(response.headers.get("content-length") ?? 0);
  if (declared>MAX_BYTES) throw new Error("Dump překračuje bezpečnostní limit 2 GB.");
  const parser=new SaxesParser({xmlns:false});
  const stack:any[]=[];
  let bytes=0, seen=0, chain=Promise.resolve();
  parser.on("opentag",tag=>stack.push({name:tag.name,attrs:tag.attributes,children:[],text:""}));
  parser.on("text",value=>{if(stack.length)stack[stack.length-1].text+=value;});
  parser.on("cdata",value=>{if(stack.length)stack[stack.length-1].text+=value;});
  parser.on("closetag",()=>{
    const node=stack.pop();
    if(!node)return;
    const parent=stack[stack.length-1];
    if(parent) {
      if(node.name.toLowerCase()==="zaznam" && parent.name.toLowerCase()!=="zaznam") {
        const raw=elementToObject(node); seen++;
        chain=chain.then(()=>onRecord(raw));
      } else parent.children.push(node);
    }
  });
  for await (const chunk of Readable.fromWeb(response.body as any)) {
    bytes+=chunk.length;
    if(bytes>MAX_BYTES) throw new Error("Dump překročil bezpečnostní limit 2 GB.");
    parser.write(chunk.toString("utf8"));
  }
  parser.close();
  await chain;
  return {bytes,seen};
}
export async function importDump(url:string) {
  const parsed=new URL(url);
  if(parsed.protocol!=="https:" || parsed.hostname!=="data.smlouvy.gov.cz") throw new Error("Povoleny jsou pouze HTTPS dumpy z data.smlouvy.gov.cz.");
  const started=now();
  const result=db.prepare("INSERT INTO import_runs(dump_url,status,started_at) VALUES(?,?,?)").run(url,"running",started);
  const runId=Number(result.lastInsertRowid);
  let seen=0, imported=0;
  try {
    const {bytes,seen:count}=await streamRecords(url,async raw=>{
      seen++;
      const record=normalizeRecord(raw,url);
      if(!record)return;
      const tx=db.transaction(()=>{
        db.prepare(`INSERT INTO contracts(record_id,contract_id,version_id,version_number,valid_record,published_at,signed_at,subject,value_czk,value_without_vat_czk,currency,source_url,source_dump,source_hash,raw_json,imported_at)
        VALUES(@recordId,@contractId,@versionId,@versionNumber,@validRecord,@publishedAt,@signedAt,@subject,@valueCzk,@valueWithoutVatCzk,@currency,@sourceUrl,@sourceDump,@sourceHash,@rawJson,@importedAt)
        ON CONFLICT(record_id) DO UPDATE SET contract_id=excluded.contract_id,version_id=excluded.version_id,version_number=excluded.version_number,valid_record=excluded.valid_record,published_at=excluded.published_at,signed_at=excluded.signed_at,subject=excluded.subject,value_czk=excluded.value_czk,value_without_vat_czk=excluded.value_without_vat_czk,currency=excluded.currency,source_url=excluded.source_url,source_dump=excluded.source_dump,source_hash=excluded.source_hash,raw_json=excluded.raw_json,imported_at=excluded.imported_at`).run({...record,validRecord:record.validRecord===null?null:Number(record.validRecord),rawJson:JSON.stringify(record.raw),importedAt:now()});
        db.prepare("DELETE FROM contract_parties WHERE record_id=?").run(record.recordId);
        const partyStmt=db.prepare("INSERT OR IGNORE INTO contract_parties(record_id,ico,name,role) VALUES(?,?,?,?)");
        for(const p of record.parties) partyStmt.run(record.recordId,p.ico,p.name,p.role);
      });
      tx(); imported++;
    });
    db.prepare("UPDATE import_runs SET status='completed',records_seen=?,records_imported=?,finished_at=? WHERE id=?").run(count,imported,now(),runId);
    return {runId,bytes,recordsSeen:count,recordsImported:imported};
  } catch(error) {
    db.prepare("UPDATE import_runs SET status='failed',records_seen=?,records_imported=?,finished_at=?,error=? WHERE id=?").run(seen,imported,now(),String(error),runId);
    throw error;
  }
}
export async function importLatestDump() {
  const response=await fetch(new URL("index.xml",BASE));
  if(!response.ok) throw new Error(`Index dumpů není dostupný: HTTP ${response.status}`);
  const xml=await response.text();
  const matches=[...xml.matchAll(/<odkaz[^>]*>([^<]+)<\/odkaz>/gi)].map(m=>m[1].trim());
  const urls=matches.filter(u=>u.startsWith("https://data.smlouvy.gov.cz/"));
  if(!urls.length) throw new Error("V index.xml nebyl nalezen žádný bezpečný odkaz na dump.");
  return importDump(urls[urls.length-1]);
}
