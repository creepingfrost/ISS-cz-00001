import express from "express";
import cors from "cors";
import { db } from "./db.js";
import { importDump, importLatestDump } from "./importer.js";

const app=express();
app.use(cors({origin:process.env.CORS_ORIGIN?.split(",") ?? ["http://localhost:5173"]}));
app.use(express.json({limit:"32kb"}));
const port=Number(process.env.API_PORT ?? 8787);
const asNumber=(v:unknown,def:number,min:number,max:number)=>Math.min(max,Math.max(min,Number.isFinite(Number(v))?Math.trunc(Number(v)):def));

app.get("/api/health",(_req,res)=>res.json({status:"ok",service:"iss-cz-api",prototype:true}));
app.get("/api/stats",(_req,res)=>{
  const contracts=(db.prepare("SELECT COUNT(*) AS n FROM contracts WHERE valid_record IS NULL OR valid_record=1").get() as any).n;
  const orgs=(db.prepare("SELECT COUNT(DISTINCT ico) AS n FROM contract_parties WHERE ico IS NOT NULL").get() as any).n;
  const last=db.prepare("SELECT finished_at FROM import_runs WHERE status='completed' ORDER BY id DESC LIMIT 1").get() as any;
  res.json({contracts,organizations:orgs,lastSync:last?.finished_at??null});
});
app.get("/api/contracts", (req,res)=>{
  const q=String(req.query.q??"").trim().slice(0,200);
  const page=asNumber(req.query.page,1,1,100000);
  const pageSize=asNumber(req.query.pageSize,25,1,100);
  const minValue=req.query.minValue===undefined?null:Number(req.query.minValue);
  const maxValue=req.query.maxValue===undefined?null:Number(req.query.maxValue);
  const from=String(req.query.from??"").slice(0,10), to=String(req.query.to??"").slice(0,10);
  const where=["(c.valid_record IS NULL OR c.valid_record=1)"];
  const params:any={};
  if(q){where.push("(c.subject LIKE @q ESCAPE '\\' OR c.contract_id LIKE @q ESCAPE '\\' OR EXISTS(SELECT 1 FROM contract_parties p WHERE p.record_id=c.record_id AND (p.name LIKE @q ESCAPE '\\' OR p.ico LIKE @q ESCAPE '\\')))");params.q=`%${q.replace(/[\\%_]/g,"\\$&")}%`;}
  if(Number.isFinite(minValue)){where.push("c.value_czk>=@minValue");params.minValue=minValue;}
  if(Number.isFinite(maxValue)){where.push("c.value_czk<=@maxValue");params.maxValue=maxValue;}
  if(/^\d{4}-\d{2}-\d{2}$/.test(from)){where.push("substr(c.published_at,1,10)>=@from");params.from=from;}
  if(/^\d{4}-\d{2}-\d{2}$/.test(to)){where.push("substr(c.published_at,1,10)<=@to");params.to=to;}
  const clause=where.join(" AND ");
  const total=(db.prepare(`SELECT COUNT(*) AS n FROM contracts c WHERE ${clause}`).get(params) as any).n;
  const rows=db.prepare(`SELECT c.record_id AS recordId,c.contract_id AS contractId,c.version_id AS versionId,c.subject,c.value_czk AS valueCzk,c.currency,c.published_at AS publishedAt,c.signed_at AS signedAt,c.source_url AS sourceUrl,c.source_hash AS sourceHash,
    (SELECT group_concat(p.name,'; ') FROM contract_parties p WHERE p.record_id=c.record_id) AS parties
    FROM contracts c WHERE ${clause} ORDER BY c.published_at DESC,c.record_id DESC LIMIT @limit OFFSET @offset`).all({...params,limit:pageSize,offset:(page-1)*pageSize});
  res.json({items:rows,total,page,pageSize,pages:Math.ceil(total/pageSize)});
});
app.get("/api/contracts/:id",(req,res)=>{
  const row=db.prepare("SELECT * FROM contracts WHERE record_id=? OR contract_id=? ORDER BY version_number DESC LIMIT 1").get(req.params.id,req.params.id) as any;
  if(!row)return res.status(404).json({error:"Smlouva nebyla nalezena."});
  row.raw=JSON.parse(row.raw_json);delete row.raw_json;
  row.parties=db.prepare("SELECT ico,name,role FROM contract_parties WHERE record_id=?").all(row.record_id);
  res.json(row);
});
app.get("/api/imports",(_req,res)=>res.json(db.prepare("SELECT id,dump_url,status,records_seen,records_imported,started_at,finished_at,error FROM import_runs ORDER BY id DESC LIMIT 20").all()));
app.post("/api/import",async(req,res)=>{
  if(process.env.ISS_CZ_ENABLE_IMPORT!=="true")return res.status(403).json({error:"Import je ve výchozím stavu vypnutý. Nastavte ISS_CZ_ENABLE_IMPORT=true pouze v důvěryhodném prostředí."});
  try {
    const url=typeof req.body?.url==="string"?req.body.url:null;
    const result=url?await importDump(url):await importLatestDump();
    res.status(202).json(result);
  } catch(error) {res.status(400).json({error:error instanceof Error?error.message:"Import selhal."});}
});
app.listen(port,()=>process.stdout.write(`ISS-CZ API listening on :${port}\n`));
