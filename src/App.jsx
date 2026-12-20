import { useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, BarChart3, Bell, Bot, ChevronDown, ChevronRight,
  CircleHelp, Command, Crown, Gauge, Gift, LayoutDashboard, LockKeyhole,
  Menu, MessageSquare, MoreHorizontal, Search, Settings2, Shield, ShieldCheck,
  Sparkles, Users, WandSparkles, X, Zap
} from "lucide-react";

const servers = [
  { name: "Le Bateau du Milliard", initials: "BM", members: "1 284", color: "violet" },
  { name: "Communauté Exora", initials: "EX", members: "326", color: "blue" },
  { name: "Mon serveur de test", initials: "ST", members: "48", color: "orange" },
];

const navigation = [
  { label: "GÉNÉRAL", items: [{ id: "overview", label: "Vue d'ensemble", icon: LayoutDashboard }] },
  { label: "GESTION DU SERVEUR", items: [
    { id: "moderation", label: "Modération", icon: ShieldCheck },
    { id: "members", label: "Membres", icon: Users },
    { id: "levels", label: "Niveaux & XP", icon: BarChart3 },
    { id: "community", label: "Communauté", icon: MessageSquare },
    { id: "giveaways", label: "Giveaways", icon: Gift },
  ]},
  { label: "CONFIGURATION", items: [
    { id: "modules", label: "Modules", icon: Command },
    { id: "settings", label: "Paramètres", icon: Settings2 },
  ]},
];

const modules = [
  { id: "anti_raid", title: "Anti-raid", description: "Protège ton serveur contre les arrivées massives.", icon: Shield, color: "purple", enabled: true, group: "Sécurité" },
  { id: "anti_spam", title: "Anti-spam", description: "Détecte et limite les messages répétitifs.", icon: Zap, color: "orange", enabled: true, group: "Sécurité" },
  { id: "anti_pub", title: "Anti-publicité", description: "Filtre les liens et publicités non autorisés.", icon: LockKeyhole, color: "blue", enabled: false, group: "Sécurité" },
  { id: "reaction_roles", title: "Rôles réactions", description: "Laisse les membres choisir leurs rôles.", icon: Users, color: "green", enabled: true, group: "Communauté" },
  { id: "birthdays", title: "Anniversaires", description: "Célèbre automatiquement les anniversaires.", icon: Crown, color: "pink", enabled: true, group: "Communauté" },
  { id: "temp_voice", title: "Vocaux personnalisés", description: "Crée des salons vocaux à la demande.", icon: MessageSquare, color: "cyan", enabled: false, group: "Communauté" },
  { id: "giveaways", title: "Giveaways", description: "Organise des concours et tirages au sort.", icon: Gift, color: "pink", enabled: true, group: "Animation" },
  { id: "lovecalc", title: "LoveCalc", description: "Active la commande de compatibilité.", icon: Sparkles, color: "purple", enabled: true, group: "Animation" },
  { id: "ai_chat", title: "IA conversationnelle", description: "Configure les réponses intelligentes d'Exora.", icon: WandSparkles, color: "blue", enabled: false, group: "Intelligence artificielle" },
];

function App() {
  const [active, setActive] = useState("overview");
  const [server, setServer] = useState(0);
  const [serverOpen, setServerOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [enabled, setEnabled] = useState(() => Object.fromEntries(modules.map(m => [m.id, m.enabled])));
  const [notice, setNotice] = useState("Aperçu de démonstration — connecte Discord pour gérer ton vrai serveur.");
  const [filter, setFilter] = useState("Tous");

  const currentServer = servers[server];
  const visibleModules = useMemo(() => modules.filter(m =>
    (filter === "Tous" || m.group === filter) &&
    (m.title.toLowerCase().includes(query.toLowerCase()) || m.description.toLowerCase().includes(query.toLowerCase()))
  ), [filter, query]);

  const pageTitles = {
    overview: ["Vue d'ensemble", "Voici ce qui se passe sur ton serveur."],
    moderation: ["Modération", "Garde un espace sain et bien organisé."],
    members: ["Membres", "Retrouve les informations essentielles de ta communauté."],
    levels: ["Niveaux & XP", "Récompense la participation de tes membres."],
    community: ["Communauté", "Fais vivre ton serveur avec des outils communautaires."],
    giveaways: ["Giveaways", "Prépare et suis tes concours."],
    modules: ["Modules", "Active et configure les fonctionnalités d'Exora."],
    settings: ["Paramètres", "Personnalise le fonctionnement d'Exora sur ton serveur."],
  };
  const [title, subtitle] = pageTitles[active];

  function toggleModule(id) {
    setEnabled(prev => ({ ...prev, [id]: !prev[id] }));
    const item = modules.find(m => m.id === id);
    setNotice(item.title + " : aperçu local modifié. La connexion à l'API sera ajoutée ensuite.");
  }

  function Sidebar() {
    return <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-mark"><Bot size={21} strokeWidth={2.2} /></div>
        <div><strong>exora<span>.</span></strong><small>CONTROL CENTER</small></div>
        <button className="icon-btn sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Fermer"><X size={18}/></button>
      </div>
      <button className="server-switch" onClick={() => setServerOpen(!serverOpen)}>
        <div className={`server-avatar ${currentServer.color}`}>{currentServer.initials}</div>
        <div className="server-copy"><strong>{currentServer.name}</strong><small>{currentServer.members} membres</small></div>
        <ChevronDown size={16} className={serverOpen ? "rotate" : ""}/>
      </button>
      {serverOpen && <div className="server-menu">{servers.map((s, i) => <button key={s.name} onClick={() => {setServer(i);setServerOpen(false);setNotice("Serveur de démonstration sélectionné.");}}><span className={`server-avatar mini ${s.color}`}>{s.initials}</span><span>{s.name}</span>{i===server && <span className="selected-dot"/>}</button>)}</div>}
      <nav className="side-nav">
        {navigation.map(group => <div className="nav-group" key={group.label}>
          <div className="nav-label">{group.label}</div>
          {group.items.map(item => <button key={item.id} className={`nav-item ${active===item.id?"active":""}`} onClick={() => {setActive(item.id);setMobileOpen(false);}}>
            <item.icon size={17}/><span>{item.label}</span>{item.id==="modules" && <span className="nav-count">9</span>}
          </button>)}
        </div>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><strong>Besoin d'aide ?</strong><p>Notre équipage est là pour t'aider.</p><a href="https://discord.com" target="_blank" rel="noreferrer">Rejoindre le support <ArrowUpRight size={13}/></a></div>
        <div className="profile"><div className="profile-avatar">V</div><div className="profile-copy"><strong>Valentin</strong><small>Administrateur</small></div><MoreHorizontal size={19}/></div>
      </div>
    </aside>;
  }

  function Overview() {
    return <>
      <div className="welcome-banner">
        <div className="welcome-glow glow-one"/><div className="welcome-glow glow-two"/>
        <div className="welcome-content"><div className="eyebrow"><span className="live-dot"/> TON ESPACE EXORA</div><h2>Ton serveur, <em>tes règles.</em></h2><p>Tout est prêt pour faire de {currentServer.name} un endroit exceptionnel.</p><button className="banner-btn" onClick={() => setActive("modules")}>Découvrir les modules <ChevronRight size={15}/></button></div>
        <div className="hero-orb"><div className="orb-ring ring-a"/><div className="orb-ring ring-b"/><div className="orb-core"><Bot size={54}/></div><Sparkles className="orb-spark spark-a" size={19}/><Sparkles className="orb-spark spark-b" size={13}/></div>
      </div>
      <div className="section-heading"><div><h3>Vue rapide</h3><p>Les indicateurs principaux de ton serveur.</p></div><span className="updated"><span className="live-dot"/> Données de démonstration</span></div>
      <div className="stats-grid">
        <Stat icon={Users} label="Membres" value={currentServer.members} change="+8,2%" tone="purple"/>
        <Stat icon={MessageSquare} label="Messages aujourd'hui" value="2 491" change="+12,4%" tone="blue"/>
        <Stat icon={ShieldCheck} label="Actions de modération" value="38" change="Ce mois-ci" tone="orange"/>
        <Stat icon={Activity} label="Modules actifs" value={Object.values(enabled).filter(Boolean).length + " / 9"} change="En fonctionnement" tone="green"/>
      </div>
      <div className="content-grid">
        <div className="panel activity-panel"><div className="panel-heading"><div><h3>Activité du serveur</h3><p>Évolution de l'activité cette semaine</p></div><button className="select-small">7 derniers jours <ChevronDown size={13}/></button></div><ActivityChart/></div>
        <div className="panel status-panel"><div className="panel-heading"><div><h3>État d'Exora</h3><p>État général des services</p></div><span className="status-pill"><span className="live-dot"/> Opérationnel</span></div><div className="service-row"><div className="service-icon purple"><Bot size={16}/></div><div><strong>Bot Discord</strong><small>Connectivité</small></div><span className="service-ok">En ligne</span></div><div className="service-row"><div className="service-icon blue"><Gauge size={16}/></div><div><strong>API Exora</strong><small>Communication</small></div><span className="service-ok">En ligne</span></div><div className="service-row"><div className="service-icon green"><BarChart3 size={16}/></div><div><strong>Dashboard</strong><small>Interface web</small></div><span className="service-ok">En ligne</span></div><div className="status-footer"><span>Dernière vérification</span><strong>À l'instant (simulation)</strong></div></div>
      </div>
      <div className="section-heading modules-heading"><div><h3>Modules populaires</h3><p>Accède rapidement à tes outils.</p></div><button className="text-link" onClick={() => setActive("modules")}>Tous les modules <ArrowUpRight size={14}/></button></div>
      <div className="quick-modules">{modules.slice(0,4).map(m => <button className="quick-module" key={m.id} onClick={() => setActive("modules")}><div className={`module-icon ${m.color}`}><m.icon size={19}/></div><div><strong>{m.title}</strong><small>{enabled[m.id]?"Activé":"Désactivé"}</small></div><ChevronRight size={16}/></button>)}</div>
    </>;
  }

  function Modules() {
    return <>
      <div className="module-toolbar"><div className="search-box"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un module..."/></div><div className="filter-pills">{["Tous","Sécurité","Communauté","Animation","Intelligence artificielle"].map(f=><button key={f} className={filter===f?"chosen":""} onClick={()=>setFilter(f)}>{f}</button>)}</div></div>
      <div className="modules-grid">{visibleModules.map(m=><div className="module-card" key={m.id}><div className="module-card-top"><div className={`module-icon large ${m.color}`}><m.icon size={21}/></div><button className={`toggle ${enabled[m.id]?"on":""}`} onClick={()=>toggleModule(m.id)} aria-label={`Activer ou désactiver ${m.title}`}><span/></button></div><div className="module-group">{m.group}</div><h3>{m.title}</h3><p>{m.description}</p><div className="module-card-bottom"><span className={enabled[m.id]?"enabled-label":"disabled-label"}><i/>{enabled[m.id]?"Activé":"Désactivé"}</span><button className="configure-btn" onClick={()=>setNotice("La page de configuration de "+m.title+" sera reliée à l'API dans la prochaine étape.")}>Configurer <ChevronRight size={14}/></button></div></div>)}</div>
      {visibleModules.length===0 && <div className="empty-state"><Search size={25}/><strong>Aucun module trouvé</strong><p>Essaie une autre recherche ou un autre filtre.</p></div>}
    </>;
  }

  function SimplePage() {
    const descriptions = {
      moderation: ["Centre de modération", "Les journaux, sanctions et outils de recherche des membres seront regroupés ici.", ShieldCheck],
      members: ["Gestion des membres", "Recherche, profils et informations des membres de ton serveur.", Users],
      levels: ["Progression de la communauté", "Configure les gains d'XP, les rôles de niveau et consulte le classement.", BarChart3],
      community: ["Outils communautaires", "Gère les rôles réactions, les vocaux personnalisés et les anniversaires.", MessageSquare],
      giveaways: ["Centre des concours", "Crée, organise et retrouve les giveaways de ton serveur.", Gift],
      settings: ["Réglages du serveur", "Configure les permissions et les préférences générales d'Exora.", Settings2],
    };
    const [heading, description, Icon] = descriptions[active];
    return <div className="coming-panel"><div className="coming-icon"><Icon size={28}/></div><span className="eyebrow">ESPACE {heading.toUpperCase()}</span><h2>{heading}</h2><p>{description}</p><div className="coming-note"><Sparkles size={16}/> Cette section est en cours de construction. Les fonctions seront connectées au bot dans les prochaines étapes.</div></div>;
  }

  return <div className="app-shell"><Sidebar/><main className="main-area"><header className="topbar"><div className="topbar-left"><button className="icon-btn mobile-menu" onClick={()=>setMobileOpen(true)} aria-label="Ouvrir le menu"><Menu size={19}/></button><div className="breadcrumbs"><span>Exora</span><ChevronRight size={13}/><strong>{title}</strong></div></div><div className="topbar-right"><div className="environment"><span className="live-dot"/> MODE DÉMO</div><button className="icon-btn notification-btn" aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">V</div></div></header>
      <div className="page-content"><div className="page-heading"><div><div className="eyebrow page-eyebrow">ESPACE DE GESTION</div><h1>{title}</h1><p>{subtitle}</p></div><button className="help-button"><CircleHelp size={16}/> Centre d'aide</button></div>
        {notice && <div className="notice"><Sparkles size={15}/><span>{notice}</span><button onClick={()=>setNotice("")} aria-label="Fermer"><X size={15}/></button></div>}
        {active==="overview"?<Overview/>:active==="modules"?<Modules/>:<SimplePage/>}
        <footer className="footer"><span>© 2026 Exora. Fait avec soin pour ta communauté.</span><span><span className="footer-dot"/> Tous les systèmes nominaux</span></footer>
      </div>
    </main></div>;
}

function Stat({icon:Icon,label,value,change,tone}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={18}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-change">{change}</div></div>; }
function ActivityChart() {
  const bars = [35,48,42,66,54,76,61,83,70,91,62,74,55,80,68,95,72,86,60,78,90,66,82,73,98,76,88,67];
  return <div className="chart-wrap"><div className="chart-y"><span>3k</span><span>2k</span><span>1k</span><span>0</span></div><div className="chart-main"><div className="chart-gridlines"><i/><i/><i/><i/></div><div className="bars">{bars.map((v,i)=><div className="bar-col" key={i}><div className="bar" style={{height:v+"%"}}/></div>)}</div><div className="chart-x"><span>Lun.</span><span>Mar.</span><span>Mer.</span><span>Jeu.</span><span>Ven.</span><span>Sam.</span><span>Dim.</span></div></div></div>;
}

export default App;