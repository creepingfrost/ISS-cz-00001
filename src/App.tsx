import { useEffect, useRef, useState } from "react";
import { Activity, ArrowRight, Bell, BookOpen, Building2, ChartNoAxesCombined, CircleHelp, Database, FileSearch, FileText, Landmark, Menu, Search, ShieldCheck } from "lucide-react";

const navigation = [
  { label: "Přehled", icon: ChartNoAxesCombined },
  { label: "Smlouvy", icon: FileText },
  { label: "Organizace", icon: Building2 },
  { label: "Analytika", icon: Activity },
  { label: "Monitoring", icon: Bell },
  { label: "Otevřená data", icon: Database }
];

function PrototypeBadge() {
  return <span className="prototype-badge"><i />PROTOTYP</span>;
}

function Brand() {
  return <div className="brand-lockup">
    <div className="brand-symbol"><Landmark size={21} strokeWidth={2} /></div>
    <div className="brand-copy"><strong>ISS-CZ</strong><span>OPEN CONTRACTS INTELLIGENCE</span></div>
  </div>;
}

export default function App() {
  const [active, setActive] = useState("Přehled");
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape") {
        searchRef.current?.blur();
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  return <div className="app-shell">
    <aside className={"sidebar " + (mobileOpen ? "is-open" : "")}>
      <div className="sidebar-brand"><Brand /><PrototypeBadge /></div>
      <div className="nav-label">PRACOVNÍ PROSTOR</div>
      <nav className="main-nav" aria-label="Hlavní navigace">
        {navigation.map(({ label, icon: Icon }) =>
          <button key={label} className={"nav-item " + (active === label ? "is-active" : "")}
            onClick={() => { setActive(label); setMobileOpen(false); }} aria-current={active === label ? "page" : undefined}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
          </button>
        )}
      </nav>
      <div className="sidebar-bottom">
        <div className="source-card">
          <div className="source-title"><ShieldCheck size={16} /> Datový původ</div>
          <p>Veřejná data Registru smluv</p>
          <small>Synchronizace zatím není připojena</small>
        </div>
        <a className="sidebar-link" href="#metodika"><BookOpen size={16} /> Metodika a zdroje</a>
        <a className="sidebar-link" href="#api"><CircleHelp size={16} /> Dokumentace API</a>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu" aria-label="Otevřít navigaci" aria-expanded={mobileOpen} onClick={() => setMobileOpen(value => !value)}><Menu size={20} /></button>
        <label className="global-search">
          <Search size={18} />
          <input ref={searchRef} value={query} onChange={e => setQuery(e.target.value)} placeholder="Vyhledat smlouvu, organizaci nebo IČO…" aria-label="Globální vyhledávání" />
          <kbd>Ctrl K</kbd>
        </label>
        <div className="topbar-meta"><span className="country-context"><img src="/czech-flag.svg" alt="" /> ČESKÁ REPUBLIKA · VEŘEJNÁ DATA</span><button aria-label="Nápověda"><CircleHelp size={19} /></button></div>
      </header>

      <div className="content">
        <div className="breadcrumbs"><span>ISS-CZ</span><span>/</span><span>VEŘEJNÉ SMLOUVY</span></div>
        <section className="hero">
          <div className="hero-copy">
            <PrototypeBadge />
            <h1>Veřejné smlouvy.<br /><em>Srozumitelně a otevřeně.</em></h1>
            <p>Vyhledávejte smlouvy, prozkoumávejte organizace a pracujte s veřejně dostupnými daty na jednom místě.</p>
            <div className="hero-actions">
              <button className="button primary" onClick={() => setActive("Smlouvy")}><Search size={16} /> Procházet smlouvy</button>
              <button className="button secondary" onClick={() => setActive("Analytika")}><ChartNoAxesCombined size={16} /> Otevřít analytiku</button>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true"><div className="hero-seal"><Landmark size={68} strokeWidth={1} /></div><span>OTEVŘENÁ DATA<br />OVĚŘITELNÝ PŮVOD</span></div>
        </section>

        <section className="metrics" aria-label="Stav dat">
          <article><span>Indexované smlouvy</span><strong>—</strong><small>Čeká na první import dat</small></article>
          <article><span>Organizace</span><strong>—</strong><small>Zatím bez ověřeného datasetu</small></article>
          <article><span>Poslední synchronizace</span><strong className="metric-status">Neprovedena</strong><small>Zdroj: veřejné exporty ISRS</small></article>
        </section>

        <section className="explore-section">
          <div className="section-heading"><div><span>ORIENTACE V DATECH</span><h2>Prozkoumat systém</h2></div><p>Vyberte oblast, kterou chcete prozkoumat.</p></div>
          <div className="explore-grid">
            <button onClick={() => setActive("Smlouvy")}><i><FileSearch size={20} /></i><span><b>Smlouvy</b><small>Vyhledávání a detail záznamů</small></span><ArrowRight size={17} /></button>
            <button onClick={() => setActive("Organizace")}><i><Building2 size={20} /></i><span><b>Organizace</b><small>Profily a smluvní vztahy</small></span><ArrowRight size={17} /></button>
            <button onClick={() => setActive("Analytika")}><i><ChartNoAxesCombined size={20} /></i><span><b>Analytika</b><small>Statistiky a časové přehledy</small></span><ArrowRight size={17} /></button>
            <button onClick={() => setActive("Otevřená data")}><i><Database size={20} /></i><span><b>Otevřená data</b><small>Zdroje, exporty a metodika</small></span><ArrowRight size={17} /></button>
          </div>
        </section>

        <section className="data-note">
          <ShieldCheck size={20} />
          <div><b>Transparentní původ dat</b><p>ISS-CZ je nezávislý prototyp. Údaje budou zobrazovány s odkazem na zdroj a časem poslední aktualizace. Zatím nejsou připojena produkční data.</p></div>
          <a href="#zdroje">Jak pracujeme s daty <ArrowRight size={15} /></a>
        </section>
        <footer><span>© ISS-CZ · Nezávislý prototyp</span><span>Projekt není oficiální službou státní správy České republiky.</span></footer>
      </div>
    </main>
  </div>;
}