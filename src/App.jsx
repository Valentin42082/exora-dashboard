import { useEffect, useState } from "react";
import { ArrowRight, Bot, Check, ChevronRight, LogOut, RefreshCw, ShieldCheck, Server, Sparkles } from "lucide-react";

function avatarUrl(user) {
  if (!user?.avatar) return null;
  const extension = user.avatar.startsWith("a_") ? "gif" : "png";
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${extension}?size=128`;
}

function guildIcon(guild) {
  return guild.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128` : null;
}

export default function App() {
  const [auth, setAuth] = useState({ loading: true, authenticated: false, user: null, guilds: [], error: "" });
  const [selectedGuild, setSelectedGuild] = useState(null);
  const [apiState, setApiState] = useState({ loading: false, error: "", data: null });
  const [savingModule, setSavingModule] = useState("");

  async function loadSession() {
    setAuth(current => ({ ...current, loading: true, error: "" }));
    try {
      const response = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.authenticated) {
        setAuth({ loading: false, authenticated: false, user: null, guilds: [], error: data.error || "" });
        return;
      }
      setAuth({ loading: false, authenticated: true, user: data.user, guilds: data.guilds || [], error: "" });
    } catch {
      setAuth({ loading: false, authenticated: false, user: null, guilds: [], error: "Impossible de joindre le serveur d'authentification." });
    }
  }

  useEffect(() => { loadSession(); }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get("auth_error");
    if (error) {
      const messages = {
        state: "La vérification de sécurité a échoué. Réessaie de te connecter.",
        token: "Discord n'a pas accepté l'échange OAuth2. Vérifie les identifiants et l'URL de redirection.",
      };
      setAuth(current => ({ ...current, error: messages[error] || "La connexion Discord a échoué." }));
      window.history.replaceState({}, "", "/");
    }
  }, []);

  const login = () => { window.location.href = "/api/auth/login"; };
  const logout = () => { window.location.href = "/api/auth/logout"; };

  async function connectSelectedGuild() {
    if (!selectedGuild || apiState.loading) return;
    setApiState({ loading: true, error: "", data: null });
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id), {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Erreur API (" + response.status + ")");
      setApiState({ loading: false, error: "", data });
    } catch (error) {
      setApiState({ loading: false, error: error.message || "Impossible de joindre Exora.", data: null });
    }
  }

  async function toggleModule(moduleKey) {
    if (!selectedGuild || !apiState.data || savingModule) return;
    const currentModules = apiState.data.config?.modules || {};
    const nextValue = !currentModules[moduleKey];
    setSavingModule(moduleKey);
    setApiState(current => ({ ...current, error: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/modules", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [moduleKey]: nextValue }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement impossible (" + response.status + ")");
      setApiState(current => ({
        ...current,
        data: { ...current.data, config: { ...current.data.config, modules: data.modules } },
      }));
    } catch (error) {
      setApiState(current => ({ ...current, error: error.message || "Impossible d'enregistrer ce module." }));
    } finally {
      setSavingModule("");
    }
  }

  const moduleLabels = {
    lovecalc: ["Calculateur d'amour", "Jeu de compatibilité entre membres.", "Communauté"],
    ai_auto_reply: ["Réponses IA", "Réponses automatiques de l'assistant Exora.", "Intelligence artificielle"],
    ai_nsfw_guard: ["Protection IA", "Détection et protection contre les contenus inappropriés.", "Intelligence artificielle"],
    mod_logs: ["Logs de modération", "Historique des actions et événements de modération.", "Modération"],
    tickets_enabled: ["Tickets", "Système de support et de tickets.", "Communauté"],
    giveaways_enabled: ["Giveaways", "Organisation de concours et tirages au sort.", "Communauté"],
    youtube_alerts: ["Alertes YouTube", "Annonce les nouvelles vidéos sur Discord.", "Notifications"],
    anti_raid: ["Anti-raid", "Protection contre les arrivées massives.", "Sécurité"],
    anti_spam: ["Anti-spam", "Protection contre les messages répétitifs.", "Sécurité"],
    anti_pub: ["Anti-publicité", "Filtrage des publicités et invitations.", "Sécurité"],
    reaction_roles: ["Rôles réactions", "Attribution de rôles via les réactions.", "Communauté"],
    birthdays: ["Anniversaires", "Annonces automatiques des anniversaires.", "Communauté"],
    temp_voice: ["Salons vocaux temporaires", "Création automatique de salons vocaux.", "Communauté"],
  };

  if (auth.loading) return <main className="auth-page"><div className="auth-card loading-card"><div className="brand-mark"><Bot size={24}/></div><div className="loader"/><h1>Préparation de ton espace</h1><p>Vérification de ta connexion Discord…</p></div></main>;

  if (!auth.authenticated) return <main className="auth-page">
    <div className="auth-glow auth-glow-a"/><div className="auth-glow auth-glow-b"/>
    <header className="auth-brand"><div className="brand-mark"><Bot size={23}/></div><span>exora<span className="brand-dot">.</span></span></header>
    <section className="auth-card">
      <div className="auth-emblem"><Bot size={38}/><Sparkles className="auth-spark" size={17}/></div>
      <div className="eyebrow">TON ESPACE DE GESTION</div>
      <h1>Gère ton serveur.<br/><em>À ta façon.</em></h1>
      <p className="auth-description">Connecte ton compte Discord pour retrouver tes serveurs et accéder aux outils de gestion d'Exora.</p>
      {auth.error && <div className="auth-error">{auth.error}</div>}
      <button className="discord-login" onClick={login}><DiscordMark/> Continuer avec Discord <ArrowRight size={17}/></button>
      <div className="auth-security"><ShieldCheck size={15}/> Connexion sécurisée via Discord OAuth2</div>
    </section>
    <footer className="auth-footer">© 2026 Exora · Control Center</footer>
  </main>;

  return <main className="auth-page server-page">
    <header className="auth-brand"><div className="brand-mark"><Bot size={23}/></div><span>exora<span className="brand-dot">.</span></span><div className="user-chip">{avatarUrl(auth.user) ? <img src={avatarUrl(auth.user)} alt=""/> : <span className="user-fallback">{(auth.user?.username || "D")[0].toUpperCase()}</span>}<span>{auth.user?.globalName || auth.user?.username}</span><button onClick={logout} title="Se déconnecter"><LogOut size={15}/></button></div></header>
    <section className="server-content">
      <div className="eyebrow">CONNEXION RÉUSSIE</div>
      <h1>Choisis ton <em>serveur.</em></h1>
      <p className="server-intro">Voici les serveurs sur lesquels ton compte possède les permissions Administrateur ou Gérer le serveur.</p>
      <div className="server-count"><Server size={16}/> {auth.guilds.length} serveur{auth.guilds.length > 1 ? "s" : ""} accessible{auth.guilds.length > 1 ? "s" : ""}</div>
      {auth.guilds.length ? <div className="real-guild-grid">{auth.guilds.map(guild => {
        const icon = guildIcon(guild);
        return <button className={selectedGuild?.id === guild.id ? "real-guild selected" : "real-guild"} key={guild.id} onClick={() => { setSelectedGuild(guild); setApiState({ loading: false, error: "", data: null }); }}>
          {icon ? <img className="guild-icon" src={icon} alt=""/> : <span className="guild-placeholder">{guild.name.slice(0, 1).toUpperCase()}</span>}
          <span className="guild-name">{guild.name}</span>
          <span className="guild-permission">{guild.owner ? "Propriétaire" : "Gestionnaire"}</span>
          <span className="guild-check">{selectedGuild?.id === guild.id ? <Check size={16}/> : <ChevronRight size={16}/>}</span>
        </button>;
      })}</div> : <div className="no-guilds"><Server size={25}/><strong>Aucun serveur disponible</strong><p>Ton compte doit être propriétaire du serveur ou posséder la permission « Gérer le serveur » ou « Administrateur ».</p></div>}
      {selectedGuild && <div className="selected-notice"><Check size={17}/><span><strong>{selectedGuild.name}</strong> sélectionné. Clique sur Continuer pour charger sa configuration depuis le bot Exora.</span></div>}
      {apiState.error && <div className="auth-error" role="alert">Connexion à Exora impossible : {apiState.error}</div>}
      {apiState.data && <div className="selected-notice"><Check size={17}/><span><strong>Serveur connecté à Exora.</strong> {apiState.data.guild?.member_count ?? "?"} membres · {Object.keys(apiState.data.config?.modules || {}).length} modules configurables chargés.</span></div>}
      {apiState.data && <section className="module-management">
        <div className="section-heading">
          <div><h3>Modules du serveur</h3><p>Les changements sont enregistrés directement sur Exora.</p></div>
          <span className="updated"><span className="live-dot"/> Synchronisé avec Orion</span>
        </div>
        <div className="modules-grid">
          {Object.entries(apiState.data.config?.modules || {}).map(([key, enabled]) => {
            const info = moduleLabels[key] || [key.replaceAll("_", " "), "Paramètre de module Exora.", "Module"];
            return <article className="module-card" key={key}>
              <div className="module-card-top">
                <div className="module-icon large purple"><Bot size={19}/></div>
                <button className={enabled ? "toggle on" : "toggle"} type="button" role="switch" aria-checked={!!enabled} aria-label={"Activer " + info[0]} disabled={!!savingModule} onClick={() => toggleModule(key)}><span/></button>
              </div>
              <div className="module-group">{info[2]}</div>
              <h3>{info[0]}</h3>
              <p>{info[1]}</p>
              <div className="module-card-bottom">
                <span className={enabled ? "enabled-label" : "disabled-label"}><i/>{savingModule === key ? "Enregistrement..." : enabled ? "Activé" : "Désactivé"}</span>
                <span className="updated">Exora</span>
              </div>
            </article>;
          })}
        </div>
      </section>}
      <div className="server-actions"><button className="refresh-button" onClick={loadSession}><RefreshCw size={15}/> Actualiser</button>{selectedGuild && <button className="continue-button" onClick={connectSelectedGuild} disabled={apiState.loading}>{apiState.loading ? "Connexion..." : apiState.data ? "Recharger" : "Continuer"} <ArrowRight size={16}/></button>}</div>
      <div className="auth-security"><ShieldCheck size={15}/> Tes identifiants Discord ne sont jamais affichés sur le site.</div>
    </section>
    <footer className="auth-footer">© 2026 Exora · Control Center</footer>
  </main>;
}

function DiscordMark() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.7 5.3A18.2 18.2 0 0 0 15.2 4l-.6 1.2a16.7 16.7 0 0 0-5.2 0L8.8 4a18.2 18.2 0 0 0-4.5 1.3C1.5 9.5.7 13.6 1.1 17.7a18.3 18.3 0 0 0 5.5 2.8l1.2-2a11.8 11.8 0 0 1-1.9-.9l.5-.4a13 13 0 0 0 11.2 0l.5.4a11.8 11.8 0 0 1-1.9.9l1.2 2a18.3 18.3 0 0 0 5.5-2.8c.5-4.8-.8-8.8-3.2-12.4ZM8.7 14.8c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Zm6.6 0c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Z"/></svg>;
}
