import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, FileSearch, Filter, RefreshCw, Search, ShieldAlert } from "lucide-react";

type Contract={recordId:string;contractId:string;subject:string;valueCzk:number|null;currency:string|null;publishedAt:string|null;sourceUrl:string;parties:string|null};
type Result={items:Contract[];total:number;page:number;pageSize:number;pages:number};
const money=(value:number|null,currency:string|null)=>value===null?"Neuvedena":new Intl.NumberFormat("cs-CZ",{style:"currency",currency:currency||"CZK",maximumFractionDigits:0}).format(value);
export default function ContractsExplorer({initialQuery}:{initialQuery:string}){
 const [query,setQuery]=useState(initialQuery);
 const [page,setPage]=useState(1);
 const [result,setResult]=useState<Result|null>(null);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");
 const [minValue,setMinValue]=useState("");
 const [maxValue,setMaxValue]=useState("");
 const [filters,setFilters]=useState(false);
 useEffect(()=>{setQuery(initialQuery);setPage(1);},[initialQuery]);
 useEffect(()=>{
  const controller=new AbortController();
  const timer=window.setTimeout(async()=>{
   setLoading(true);setError("");
   try{
    const params=new URLSearchParams({q:query,page:String(page),pageSize:"25"});
    if(minValue)params.set("minValue",minValue);
    if(maxValue)params.set("maxValue",maxValue);
    const response=await fetch("/api/contracts?"+params,{signal:controller.signal});
    if(!response.ok)throw new Error(response.status===404?"API není dostupné. Spusťte lokální API server.":`API vrátilo HTTP ${response.status}.`);
    setResult(await response.json());
   }catch(e){if(!controller.signal.aborted){setError(e instanceof Error?e.message:"Nepodařilo se načíst smlouvy.");setResult(null);}}
   finally{if(!controller.signal.aborted)setLoading(false);}
  },250);
  return()=>{window.clearTimeout(timer);controller.abort();};
 },[query,page,minValue,maxValue]);
 return <section className="contracts-explorer">
  <div className="explorer-title"><div><span className="section-kicker">VEŘEJNÁ EVIDENCE</span><h1>Vyhledávání smluv</h1><p>Procházejte zveřejněná metadata a ověřujte každý záznam u původního zdroje.</p></div><span className="prototype-inline">PROTOTYP</span></div>
  <div className="contract-search"><Search size={19}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}} placeholder="Název, IČO, smluvní strana nebo ID smlouvy…" aria-label="Hledat smlouvy"/><button onClick={()=>setFilters(v=>!v)} aria-expanded={filters}><Filter size={16}/> Filtry</button></div>
  {filters&&<div className="filter-panel"><label>Minimální hodnota (Kč)<input type="number" min="0" value={minValue} onChange={e=>{setMinValue(e.target.value);setPage(1);}} placeholder="Bez omezení"/></label><label>Maximální hodnota (Kč)<input type="number" min="0" value={maxValue} onChange={e=>{setMaxValue(e.target.value);setPage(1);}} placeholder="Bez omezení"/></label><button className="filter-reset" onClick={()=>{setMinValue("");setMaxValue("");}}>Vymazat filtry</button></div>}
  <div className="results-toolbar"><span>{result?new Intl.NumberFormat("cs-CZ").format(result.total)+" výsledků":"Výsledky z lokální databáze"}</span><button onClick={()=>setPage(1)}><RefreshCw size={14}/> Obnovit</button></div>
  {loading&&<div className="explorer-state">Načítám smlouvy…</div>}
  {!loading&&error&&<div className="explorer-error"><ShieldAlert size={20}/><div><b>Datové API není dostupné</b><p>{error} Výsledky se nezobrazují, aby nebyla zaměněna demonstrační data za skutečné.</p><code>npm run api</code></div></div>}
  {!loading&&!error&&result&&result.items.length===0&&<div className="explorer-state"><FileSearch size={26}/><b>Nebyly nalezeny žádné smlouvy</b><span>Zkuste změnit hledaný výraz nebo filtry.</span></div>}
  {!loading&&!error&&result&&result.items.length>0&&<div className="contracts-table-wrap"><table className="contracts-table"><thead><tr><th>Smlouva</th><th>Smluvní strany</th><th>Hodnota</th><th>Zveřejněno</th><th></th></tr></thead><tbody>{result.items.map(row=><tr key={row.recordId}><td><b>{row.subject}</b><small>ID {row.contractId}</small></td><td>{row.parties||"Neuvedeno"}</td><td className="contract-value">{money(row.valueCzk,row.currency)}</td><td>{row.publishedAt?new Date(row.publishedAt).toLocaleDateString("cs-CZ"):"—"}</td><td><a href={row.sourceUrl} target="_blank" rel="noreferrer" aria-label="Otevřít originální záznam"><ArrowUpRight size={17}/></a></td></tr>)}</tbody></table></div>}
  {!loading&&!error&&result&&result.pages>1&&<div className="pagination"><span>Strana {result.page} z {result.pages}</span><div><button disabled={page<=1} onClick={()=>setPage(p=>Math.max(1,p-1))} aria-label="Předchozí strana"><ChevronLeft size={17}/></button><button disabled={page>=result.pages} onClick={()=>setPage(p=>p+1)} aria-label="Další strana"><ChevronRight size={17}/></button></div></div>}
  <div className="explorer-source">Zdroj: <a href="https://smlouvy.gov.cz/stranka/otevrena-data" target="_blank" rel="noreferrer">Otevřená data Registru smluv</a> · Lokální index ISS-CZ · Nezávislý prototyp</div>
 </section>;
}
