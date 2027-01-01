import { useEffect, useState } from "react";
import { ArrowRight, Bot, Check, ChevronRight, ChevronLeft, LogOut, RefreshCw, Search, ShieldCheck, Server, Sparkles, Users, Plus, Trash2, LayoutDashboard, ClipboardList, AlertTriangle, Settings, Package, Zap, MessageSquare, Gift, Trophy, Clock, Tags, Send, CalendarDays, Cake, Medal, Pencil, Code, MessageSquareText } from "lucide-react";

const ROUTE_TO_PAGE = { configuration: "moderation-config", "logs-actions": "moderation-logs", infractions: "moderation-infractions", "actions-automatiques": "moderation-automatic" };
const PAGE_TO_ROUTE = { "moderation-config": "configuration", "moderation-logs": "logs-actions", "moderation-infractions": "infractions", "moderation-automatic": "actions-automatiques" };

function avatarUrl(user) {
  if (!user?.avatar) return null;
  const extension = user.avatar.startsWith("a_") ? "gif" : "png";
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${extension}?size=128`;
}

let exoraBotProfileCache = null;
let exoraBotProfileFetchedAt = 0;
let exoraBotProfilePending = null;

async function getExoraBotProfile() {
  if (exoraBotProfileCache && Date.now() - exoraBotProfileFetchedAt < 15000) return exoraBotProfileCache;
  if (exoraBotProfilePending) return exoraBotProfilePending;
  exoraBotProfilePending = fetch("/api/bot/profile", { cache: "no-store" })
    .then(async response => {
      if (!response.ok) throw new Error("Profil Exora indisponible");
      const data = await response.json();
      if (!data?.ok || !data.avatar_url) throw new Error("Avatar Exora indisponible");
      exoraBotProfileCache = data;
      exoraBotProfileFetchedAt = Date.now();
      return data;
    })
    .catch(() => exoraBotProfileCache)
    .finally(() => { exoraBotProfilePending = null; });
  return exoraBotProfilePending;
}

function ExoraAvatar({ size = 24 }) {
  const [avatar, setAvatar] = useState(null);
  useEffect(() => {
    let active = true;
    const refresh = () => getExoraBotProfile().then(profile => {
      if (active && profile?.avatar_url) setAvatar(profile.avatar_url);
    });
    refresh();
    const interval = window.setInterval(refresh, 20000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);
  return avatar
    ? <img className="exora-live-avatar" src={avatar} alt="Avatar du bot Exora" style={{ width: size, height: size }} />
    : <Bot size={size} />;
}

function guildIcon(guild) {
  return guild.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128` : null;
}

export default function App() {
  const [auth, setAuth] = useState({ loading: true, authenticated: false, user: null, guilds: [], error: "" });
  const [creatorState, setCreatorState] = useState({ loading: true, isCreator: false, totpEnabled: false, unlocked: false, secret: "", code: "", captchaToken: "", error: "", success: "", overview: null, busy: false, lastActivity: Date.now() });
  const [expandedDiagnosticGuild, setExpandedDiagnosticGuild] = useState("");

  const [selectedGuild, setSelectedGuild] = useState(null);
  const [apiState, setApiState] = useState({ loading: false, error: "", data: null });
  const [savingModule, setSavingModule] = useState("");
  const [moduleSearch, setModuleSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [savingModeration, setSavingModeration] = useState(false);
  const [moderationMessage, setModerationMessage] = useState("");
  const [moderationTab, setModerationTab] = useState("config");
  const [activePage, setActivePage] = useState("overview");
  const [membersState, setMembersState] = useState({ loading: false, error: "", members: [], total: 0, page: 1, pages: 1, limit: 50, query: "", roleId: "", cachedCount: 0, cacheComplete: true });
  const [levelsState, setLevelsState] = useState({ loading: false, saving: false, error: "", members: [], total: 0, page: 1, pages: 1, query: "", sort: "level", summary: null, config: null, channels: [], roles: [], rewardRoles: [], cacheComplete: true, cachedCount: 0 });
  const [moderationLogsState, setModerationLogsState] = useState({ loading: false, error: "", logs: [], total: 0 });
  const [moderationInfractionsState, setModerationInfractionsState] = useState({ loading: false, error: "", infractions: [], total: 0, membersAffected: 0 });
  const [infractionsQuery, setInfractionsQuery] = useState("");
  const [automaticActionsState, setAutomaticActionsState] = useState({ loading: false, error: "", events: [], total: 0 });
  const [automaticActionsQuery, setAutomaticActionsQuery] = useState("");
  const [automaticActionsFilter, setAutomaticActionsFilter] = useState("all");
  const [advancedStatsState, setAdvancedStatsState] = useState({ loading: false, error: "", days: 30, data: null });
  const [communityState, setCommunityState] = useState({ loading: false, saving: false, error: "", success: "", tab: "birthdays", leaderboardSort: "level", birthdays: [], birthdayConfig: { channel_id: "", announcement_template: "🎂 Joyeux anniversaire <@{user_id}> (**{username}**) sur **{guild_name}** ! 🎉" }, channels: [], members: [], events: [], xpLeaders: [], activityLeaders: [] });
  const [customCommandsState, setCustomCommandsState] = useState({ loading: false, saving: false, error: "", success: "", prefix: "!", commands: [], variables: [] });
  const [customCommandForm, setCustomCommandForm] = useState({ id: "", name: "", response: "", enabled: true });
  const [wordReactionsState, setWordReactionsState] = useState({ loading: false, saving: false, error: "", success: "", rules: [] });
  const [socialState, setSocialState] = useState({ loading: false, saving: false, error: "", success: "", accounts: {}, settings: {}, channels: [], roles: [], moduleEnabled: true, busyProvider: "" });
  const [wordReactionForm, setWordReactionForm] = useState({ id: "", trigger: "", action: "reaction", emoji: "👀", response: "", match_mode: "contains", enabled: true });
  const [birthdayForm, setBirthdayForm] = useState({ user_id: "", birth_date: "" });
  const [eventForm, setEventForm] = useState({ name: "", description: "", location: "", start_time: "", end_time: "" });
  const [eventEditingId, setEventEditingId] = useState("");
  const [eventEditingStatus, setEventEditingStatus] = useState("");
  const [newRewardRoleName, setNewRewardRoleName] = useState("");
  const [newRewardRoleColor, setNewRewardRoleColor] = useState("#8B75F5");
  const [creatingRewardRole, setCreatingRewardRole] = useState(false);
  const [serverConfigState, setServerConfigState] = useState({ saving: false, error: "", success: "", config: {} });
  const [welcomeTab, setWelcomeTab] = useState("welcome");
  const [ticketsState, setTicketsState] = useState({ saving: false, deploying: false, error: "", success: "", panel_channel: "", support_role: "", log_channel: "", title: "🎫 Support — Ouvrir un Ticket", description: "Explique ta demande clairement : l’équipe te répondra dès que possible.", color: "#06b6d4", footer: "Exora • Centre d’Assistance", counter: 0 });
  const [transcriptsState, setTranscriptsState] = useState({ loading: false, error: "", transcripts: [], selected: null });
  const [giveawaysState, setGiveawaysState] = useState({ loading: false, error: "", active: [], history: [], enabled: true, stats: { active_count: 0, ended_count: 0, participants_active: 0 } });
  const [giveawayEditor, setGiveawayEditor] = useState({ open: false, mode: "create", item: null, saving: false, error: "" });
  const [giveawayDetail, setGiveawayDetail] = useState(null);
  const [roleManagerName, setRoleManagerName] = useState("");
  const [roleManagerColor, setRoleManagerColor] = useState("#8B75F5");
  const [roleManagerState, setRoleManagerState] = useState({ loading: false, saving: false, error: "", success: "" });
  const [captchaState, setCaptchaState] = useState({ loading: false, saving: false, error: "", success: "", config: { enabled: true, verification_channel_id: "", role_id: "", timeout_seconds: 120, max_attempts: 3, honeypot_channel_id: "", logs_channel_id: "", public_guild_id: "", owner_user_id: "", auto_verify_public: true }, channels: [], roles: [] });
  const [reactionRolesState, setReactionRolesState] = useState({ loading: false, saving: false, deploying: "", error: "", success: "", panels: [], channels: [], roles: [] });
  const [reactionRoleEditor, setReactionRoleEditor] = useState({ open: false, mode: "create", panelId: "", title: "🎭 Choix des rôles", description: "Clique sur les boutons ci-dessous pour recevoir ou retirer les rôles de ton choix.", footer: "", color: "#5865F2", channel_id: "", content: "", mention_everyone: false, roles: [] });
  const [roleEditor, setRoleEditor] = useState({ role: null, name: "", color: "#8B75F5", saving: false });
  const [welcomeEditorState, setWelcomeEditorState] = useState({
    saving: false, error: "", success: "", welcome_enabled: true,
    welcome_title: "🏴‍☠️ Bienvenue à bord !",
    welcome_description: "Salut {member} ! 🎉\n\nTu viens de rejoindre **{server}** !\n\n🌊 Prépare-toi à discuter, partager et vivre de grandes aventures avec nous !",
    welcome_footer: "{server} • Bonne aventure, moussaillon !",
    welcome_image_url: "https://media.discordapp.net/attachments/1563609890667233379/1568585032648491008/Le_bateau_du_1.png?ex=6af05a26&is=6aef08a6&hm=c647a95e9c3b5e83296564b97636b3880c49f7c5eb2e47d73f7b69b97e334da1&=&format=webp&quality=lossless&width=1536&height=864",
    departure_enabled: true, departure_title: "👋 Membre parti",
    departure_description: "**{member}** a quitté le serveur.\nNous étions {member_count} membres."
  });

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
    if (!auth.authenticated) return;
    let cancelled = false;
    fetch("/api/exora/creator/status", { credentials: "same-origin", cache: "no-store" })
      .then(response => response.json().then(data => ({ response, data })))
      .then(({ data }) => {
        if (cancelled) return;
        setCreatorState(current => ({ ...current, loading: false, isCreator: !!data.is_creator, totpEnabled: !!data.totp_enabled, unlocked: !!data.unlocked, lastActivity: Date.now() }));
        if (data.is_creator && data.unlocked) loadCreatorOverview();
      })
      .catch(() => { if (!cancelled) setCreatorState(current => ({ ...current, loading: false })); });
    return () => { cancelled = true; };
  }, [auth.authenticated]);

  useEffect(() => {
    if (activePage !== "creator" || !creatorState.isCreator || !creatorState.totpEnabled || creatorState.unlocked) return;
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
    if (!siteKey) return;
    let attempts = 0;
    let timer;
    const renderWidget = () => {
      const target = document.getElementById("creator-turnstile");
      if (window.turnstile && target) {
        window.creatorTurnstileWidget = window.turnstile.render(target, {
          sitekey: siteKey,
          callback: token => setCreatorState(current => ({ ...current, captchaToken: token })),
          "expired-callback": () => setCreatorState(current => ({ ...current, captchaToken: "" })),
          "error-callback": () => setCreatorState(current => ({ ...current, captchaToken: "", error: "Le CAPTCHA n'a pas pu être chargé." })),
          theme: "dark",
        });
        return;
      }
      if (attempts++ < 40) timer = window.setTimeout(renderWidget, 250);
    };
    renderWidget();
    return () => {
      if (timer) window.clearTimeout(timer);
      if (window.turnstile && window.creatorTurnstileWidget) {
        try { window.turnstile.remove(window.creatorTurnstileWidget); } catch {}
        window.creatorTurnstileWidget = null;
      }
    };
  }, [activePage, creatorState.isCreator, creatorState.totpEnabled, creatorState.unlocked]);

  useEffect(() => {
    if (!creatorState.unlocked) return;
    const markActivity = () => setCreatorState(current => ({ ...current, lastActivity: Date.now() }));
    ["pointerdown", "keydown", "touchstart", "scroll"].forEach(name => window.addEventListener(name, markActivity, { passive: true }));
    const lockOnExit = () => { try { fetch("/api/exora/creator/security/lock", { method: "POST", credentials: "same-origin", keepalive: true }); } catch {} };
    window.addEventListener("pagehide", lockOnExit);
    const heartbeat = window.setInterval(async () => {
      if (Date.now() - creatorState.lastActivity >= 30 * 60 * 1000) {
        try { await fetch("/api/exora/creator/security/lock", { method: "POST", credentials: "same-origin", keepalive: true }); } catch {}
        setCreatorState(current => ({ ...current, unlocked: false, overview: null, error: "Session verrouillée après 30 minutes sans activité." }));
        setSelectedGuild(null);
        setApiState({ loading: false, error: "", data: null });
        setActivePage("creator");
        window.history.replaceState({}, "", "/createur");
        return;
      }
      try {
        const response = await fetch("/api/exora/creator/security/heartbeat", { method: "POST", credentials: "same-origin", cache: "no-store" });
        if (response.status === 401) {
          setCreatorState(current => ({ ...current, unlocked: false, overview: null, error: "Session expirée. Vérifie à nouveau ton identité." }));
          setSelectedGuild(null);
          setApiState({ loading: false, error: "", data: null });
          setActivePage("creator");
          window.history.replaceState({}, "", "/createur");
        }
      } catch {}
    }, 30 * 1000);
    return () => {
      ["pointerdown", "keydown", "touchstart", "scroll"].forEach(name => window.removeEventListener(name, markActivity));
      window.clearInterval(heartbeat);
      window.removeEventListener("pagehide", lockOnExit);
    };
  }, [creatorState.unlocked, creatorState.lastActivity]);
  useEffect(() => {
    if (!auth.authenticated) return;
    if (window.location.pathname === "/createur" || window.location.pathname === "/createur/") {
      setActivePage("creator");
      return;
    }
    const match = window.location.pathname.match(/^\/serveur\/(\d{15,22})(?:\/([a-z0-9-]+))?\/?$/i);
    if (!match) return;
    const guild = auth.guilds.find(item => String(item.id) === match[1]);
    if (!guild) {
      if (creatorState.loading) return;
      if (creatorState.isCreator) {
        if (!creatorState.unlocked) {
          setActivePage("creator");
          window.history.replaceState({}, "", "/createur");
        }
        return;
      }
      window.history.replaceState({}, "", "/dashboard");
      return;
    }
    const routePage = match[2] || "overview";
    setSelectedGuild(current => current?.id === guild.id ? current : guild);
    setActivePage(ROUTE_TO_PAGE[routePage] || routePage);
    if (ROUTE_TO_PAGE[routePage]) setModerationTab(ROUTE_TO_PAGE[routePage].replace("moderation-", ""));
  }, [auth.authenticated, auth.guilds, creatorState.loading, creatorState.isCreator, creatorState.unlocked]);

  useEffect(() => {
    const handlePopState = () => {
      const stayingInCreator = window.location.pathname === "/createur" || window.location.pathname === "/createur/";
      if (!stayingInCreator && activePage === "creator" && creatorState.unlocked) {
        try { fetch("/api/exora/creator/security/lock", { method: "POST", credentials: "same-origin", keepalive: true }); } catch {}
        setCreatorState(current => ({ ...current, unlocked: false, overview: null, captchaToken: "", code: "" }));
      }
      if (stayingInCreator) {
        setSelectedGuild(null);
        setApiState({ loading: false, error: "", data: null });
        setActivePage("creator");
        return;
      }
      const match = window.location.pathname.match(/^\/serveur\/(\d{15,22})(?:\/([a-z0-9-]+))?\/?$/i);
      if (!match) {
        setSelectedGuild(null);
        setApiState({ loading: false, error: "", data: null });
        setActivePage("overview");
        return;
      }
      const guild = auth.guilds.find(item => String(item.id) === match[1]);
      if (!guild) return;
      const routePage = match[2] || "overview";
      setSelectedGuild(guild);
      setActivePage(ROUTE_TO_PAGE[routePage] || routePage);
      if (ROUTE_TO_PAGE[routePage]) setModerationTab(ROUTE_TO_PAGE[routePage].replace("moderation-", ""));
      setApiState({ loading: false, error: "", data: null });
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [auth.guilds, activePage, creatorState.unlocked]);

  useEffect(() => {
    if (!auth.authenticated || !creatorState.isCreator || !creatorState.unlocked) return;
    const match = window.location.pathname.match(/^\/serveur\/(\d{15,22})(?:\/([a-z0-9-]+))?\/?$/i);
    if (!match || auth.guilds.some(item => String(item.id) === match[1]) || selectedGuild?.id === match[1]) return;
    let cancelled = false;
    fetch("/api/exora/creator/overview", { credentials: "same-origin", cache: "no-store" })
      .then(response => response.json().then(data => ({ response, data })))
      .then(({ response, data }) => {
        if (cancelled || !response.ok || !data.ok) return;
        const server = (data.servers || []).find(item => String(item.id) === match[1]);
        if (!server) return;
        const guild = { id: String(server.id), name: server.name, icon: server.icon || null, owner: true };
        setSelectedGuild(guild);
        const routePage = match[2] || "overview";
        setActivePage(ROUTE_TO_PAGE[routePage] || routePage);
        if (ROUTE_TO_PAGE[routePage]) setModerationTab(ROUTE_TO_PAGE[routePage].replace("moderation-", ""));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [auth.authenticated, auth.guilds, creatorState.isCreator, creatorState.unlocked, selectedGuild?.id]);

  useEffect(() => {
    if (!auth.authenticated || !selectedGuild || apiState.data || apiState.loading) return;
    const route = window.location.pathname.match(/^\/serveur\/(\d{15,22})(?:\/([a-z0-9-]+))?\/?$/i);
    if (route && route[1] === String(selectedGuild.id)) connectSelectedGuild();
  }, [auth.authenticated, selectedGuild?.id]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connected = params.get("social_connected");
    const error = params.get("social_error");
    if (connected || error) {
      setActivePage("social");
      setSocialState(current => ({ ...current, success: connected ? "Compte " + connected + " connecté avec succès." : "", error: error ? "La connexion du compte " + error + " a échoué. Vérifie la configuration OAuth puis réessaie." : "" }));
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (apiState.data && selectedGuild && activePage === "advanced-stats") loadAdvancedStats(advancedStatsState.days);
  }, [activePage, selectedGuild?.id, apiState.data]);

  useEffect(() => {
    if (apiState.data && selectedGuild && ["birthdays", "events", "leaderboard"].includes(activePage)) loadCommunity();
    if (apiState.data && selectedGuild && activePage === "custom-commands") loadCustomCommands();
    if (apiState.data && selectedGuild && activePage === "word-reactions") loadWordReactions();
    if (apiState.data && selectedGuild && activePage === "social") loadSocial();
  }, [activePage, selectedGuild?.id, apiState.data]);

  useEffect(() => {
    if (apiState.data && selectedGuild && activePage === "moderation-logs") {
      loadModerationLogs();
    }
  }, [activePage, selectedGuild?.id, apiState.data]);

  useEffect(() => {
    if (apiState.data && selectedGuild && activePage === "moderation-infractions") {
      loadModerationInfractions();
    }
  }, [activePage, selectedGuild?.id, apiState.data]);

  useEffect(() => {
    if (apiState.data && selectedGuild && activePage === "moderation-automatic") {
      loadAutomaticActions();
    }
  }, [activePage, selectedGuild?.id, apiState.data]);

  useEffect(() => {
    if (apiState.data && selectedGuild && activePage === "tickets") {
      loadTicketTranscripts();
    }
  }, [activePage, selectedGuild?.id, apiState.data]);

  useEffect(() => {
    if (apiState.data && selectedGuild && activePage === "giveaways") {
      loadGiveaways();
    }
  }, [activePage, selectedGuild?.id, apiState.data]);

  useEffect(() => {
    if (apiState.data && selectedGuild && activePage === "captcha") loadCaptchaConfig();
  }, [activePage, selectedGuild?.id, apiState.data]);

  useEffect(() => {
    if (apiState.data && selectedGuild && activePage === "reaction-roles") loadReactionRoles();
  }, [activePage, selectedGuild?.id, apiState.data]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get("auth_error");
    if (error) {
      const messages = {
        state: "La vérification de sécurité a échoué. Réessaie de te connecter.",
        token: "Discord n'a pas accepté l'échange OAuth2. Vérifie les identifiants et l'URL de redirection.",
      };
      setAuth(current => ({ ...current, error: messages[error] || "La connexion Discord a échoué." }));
      window.history.replaceState({}, "", "/dashboard");
    }
  }, []);

  const login = () => { window.location.href = "/api/auth/login"; };
  const logout = () => { window.location.href = "/api/auth/logout"; };

  async function startCreatorSetup() {
    setCreatorState(current => ({ ...current, busy: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/creator/security/setup/start", { method: "POST", credentials: "same-origin" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Impossible de préparer la double authentification.");
      setCreatorState(current => ({ ...current, busy: false, secret: data.secret, success: "Ajoute cette clé à ton application d'authentification, puis confirme le code à six chiffres." }));
    } catch (error) { setCreatorState(current => ({ ...current, busy: false, error: error.message })); }
  }

  async function confirmCreatorSetup() {
    setCreatorState(current => ({ ...current, busy: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/creator/security/setup/confirm", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: creatorState.code }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Code de vérification incorrect.");
      setCreatorState(current => ({ ...current, busy: false, totpEnabled: true, secret: "", code: "", success: "Double authentification activée. Tu peux maintenant déverrouiller le Centre de contrôle." }));
    } catch (error) { setCreatorState(current => ({ ...current, busy: false, error: error.message })); }
  }

  async function unlockCreator() {
    setCreatorState(current => ({ ...current, busy: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/creator/security/unlock", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: creatorState.code, captcha_token: creatorState.captchaToken }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Déverrouillage refusé.");
      setCreatorState(current => ({ ...current, busy: false, unlocked: true, code: "", captchaToken: "", error: "", success: "", lastActivity: Date.now() }));
      await loadCreatorOverview();
      if (window.turnstile && window.creatorTurnstileWidget) window.turnstile.reset(window.creatorTurnstileWidget);
    } catch (error) {
      setCreatorState(current => ({ ...current, busy: false, error: error.message }));
      if (window.turnstile && window.creatorTurnstileWidget) window.turnstile.reset(window.creatorTurnstileWidget);
    }
  }

  async function loadCreatorOverview() {
    try {
      const response = await fetch("/api/exora/creator/overview", { credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des diagnostics impossible.");
      setCreatorState(current => ({ ...current, overview: data, error: "" }));
    } catch (error) { setCreatorState(current => ({ ...current, error: error.message })); }
  }

  async function lockCreator() {
    try { await fetch("/api/exora/creator/security/lock", { method: "POST", credentials: "same-origin", keepalive: true }); } catch {}
    setCreatorState(current => ({ ...current, unlocked: false, overview: null, captchaToken: "", code: "", success: "Centre de contrôle verrouillé." }));
  }
  function openGuild(guild) {
    setSelectedGuild(guild);
    setActivePage("overview");
    setApiState({ loading: false, error: "", data: null });
    setMembersState({ loading: false, error: "", members: [], total: 0, page: 1, pages: 1, limit: 50, query: "", roleId: "", cachedCount: 0, cacheComplete: true });
    window.history.pushState({}, "", "/serveur/" + encodeURIComponent(guild.id));
  }
  function navigatePage(page) {
    setActivePage(page);
    if (page.startsWith("moderation-")) setModerationTab(page.replace("moderation-", ""));
    if (selectedGuild) {
      const slug = PAGE_TO_ROUTE[page] || page;
      const suffix = page === "overview" ? "" : "/" + slug;
      window.history.pushState({}, "", "/serveur/" + encodeURIComponent(selectedGuild.id) + suffix);
    }
  }
  function openCreator() {
    setSelectedGuild(null);
    setApiState({ loading: false, error: "", data: null });
    setActivePage("creator");
    window.history.pushState({}, "", "/createur");
  }
  function openCreatorServer(server) {
    // Quitter le Centre de contrôle verrouille immédiatement la session TOTP.
    void lockCreator();
    const guild = { id: String(server.id), name: server.name, icon: server.icon || null, owner: true };
    setSelectedGuild(guild);
    setActivePage("overview");
    setApiState({ loading: false, error: "", data: null });
    setMembersState({ loading: false, error: "", members: [], total: 0, page: 1, pages: 1, limit: 50, query: "", roleId: "", cachedCount: 0, cacheComplete: true });
    window.history.pushState({}, "", "/serveur/" + encodeURIComponent(guild.id));
  }

  async function loadMembers(options = {}) {
    if (!selectedGuild) return;
    const page = options.page ?? membersState.page ?? 1;
    const query = options.query ?? membersState.query ?? "";
    const roleId = options.roleId ?? membersState.roleId ?? "";
    setMembersState(current => ({ ...current, loading: true, error: "" }));
    const params = new URLSearchParams({ page: String(page), limit: "50" });
    if (query.trim()) params.set("q", query.trim());
    if (roleId) params.set("role_id", roleId);
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/members?" + params.toString(), {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des membres impossible (" + response.status + ")");
      setMembersState(current => ({
        ...current,
        loading: false,
        error: "",
        members: data.members || [],
        total: Number(data.total || 0),
        page: Number(data.page || 1),
        pages: Number(data.pages || 1),
        limit: Number(data.limit || 50),
        query,
        roleId,
        cachedCount: Number(data.cached_count || 0),
        cacheComplete: data.cache_complete !== false,
      }));
    } catch (error) {
      setMembersState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les membres." }));
    }
  }

  async function loadLevels(options = {}) {
    if (!selectedGuild) return;
    const page = options.page ?? levelsState.page ?? 1;
    const query = options.query ?? levelsState.query ?? "";
    const sort = options.sort ?? levelsState.sort ?? "level";
    setLevelsState(current => ({ ...current, loading: true, error: "" }));
    const params = new URLSearchParams({ page: String(page), limit: "50", sort });
    if (query.trim()) params.set("q", query.trim());
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/levels?" + params.toString(), { credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des niveaux impossible (" + response.status + ")");
      setLevelsState(current => ({ ...current, loading: false, error: "", members: data.members || [], total: Number(data.total || 0), page: Number(data.page || 1), pages: Number(data.pages || 1), query, sort, summary: data.summary || null, config: data.config || null, channels: data.channels || [], rewardRoles: data.reward_roles || [], roles: data.roles || [], cacheComplete: data.cache_complete !== false, cachedCount: Number(data.cached_count || 0) }));
    } catch (error) {
      setLevelsState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les niveaux." }));
    }
  }

  async function refreshManagedRoles() {
    if (!selectedGuild || roleManagerState.loading) return;
    setRoleManagerState(current => ({ ...current, loading: true, error: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/levels?page=1&limit=1", {
        credentials: "same-origin", cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des rôles impossible.");
      setLevelsState(current => ({ ...current, roles: data.roles || [] }));
      setRoleManagerState(current => ({ ...current, loading: false, error: "" }));
    } catch (error) {
      setRoleManagerState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les rôles." }));
    }
  }

  async function createCustomRole(event) {
    event.preventDefault();
    if (!selectedGuild || roleManagerState.saving) return;
    const name = roleManagerName.trim();
    if (!name) {
      setRoleManagerState(current => ({ ...current, error: "Saisis un nom de rôle." }));
      return;
    }
    setRoleManagerState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/levels/roles", {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color: roleManagerColor }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Création du rôle impossible.");
      setRoleManagerName("");
      const rolesResponse = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/levels?page=1&limit=1", {
        credentials: "same-origin", cache: "no-store",
      });
      const rolesData = await rolesResponse.json().catch(() => ({}));
      if (rolesResponse.ok && rolesData.ok) {
        setLevelsState(current => ({ ...current, roles: rolesData.roles || [] }));
      }
      setRoleManagerState({ loading: false, saving: false, error: "", success: "Le rôle « " + data.role.name + " » a bien été créé sur Discord." });
    } catch (error) {
      setRoleManagerState(current => ({ ...current, saving: false, error: error.message || "Impossible de créer le rôle." }));
    }
  }

  function openRoleEditor(role) {
    setRoleManagerState(current => ({ ...current, error: "", success: "" }));
    setRoleEditor({ role, name: role.name, color: role.color || "#8B75F5", saving: false });
  }

  async function saveCustomRole(event) {
    event.preventDefault();
    if (!selectedGuild || !roleEditor.role || roleEditor.saving) return;
    const name = roleEditor.name.trim();
    if (!name) {
      setRoleManagerState(current => ({ ...current, error: "Le nom du rôle ne peut pas être vide." }));
      return;
    }
    setRoleEditor(current => ({ ...current, saving: true }));
    setRoleManagerState(current => ({ ...current, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/levels/roles/" + encodeURIComponent(roleEditor.role.id), {
        method: "PATCH", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color: roleEditor.color }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Modification du rôle impossible.");
      const rolesResponse = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/levels?page=1&limit=1", { credentials: "same-origin", cache: "no-store" });
      const rolesData = await rolesResponse.json().catch(() => ({}));
      if (rolesResponse.ok && rolesData.ok) setLevelsState(current => ({ ...current, roles: rolesData.roles || [] }));
      setRoleEditor({ role: null, name: "", color: "#8B75F5", saving: false });
      setRoleManagerState(current => ({ ...current, error: "", success: "Le rôle « " + data.role.name + " » a bien été modifié." }));
    } catch (error) {
      setRoleEditor(current => ({ ...current, saving: false }));
      setRoleManagerState(current => ({ ...current, error: error.message || "Impossible de modifier le rôle." }));
    }
  }

  async function deleteCustomRole(role) {
    if (!selectedGuild || !role) return;
    if (!window.confirm("Supprimer définitivement le rôle « " + role.name + " » du serveur Discord ? Cette action est irréversible.")) return;
    setRoleManagerState(current => ({ ...current, loading: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/levels/roles/" + encodeURIComponent(role.id), {
        method: "DELETE", credentials: "same-origin", cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Suppression du rôle impossible.");
      setLevelsState(current => ({ ...current, roles: current.roles.filter(item => item.id !== role.id) }));
      setRoleManagerState(current => ({ ...current, loading: false, error: "", success: "Le rôle « " + role.name + " » a été supprimé du serveur." }));
    } catch (error) {
      setRoleManagerState(current => ({ ...current, loading: false, error: error.message || "Impossible de supprimer le rôle." }));
    }
  }

  async function loadAdvancedStats(days = advancedStatsState.days) {
    if (!selectedGuild) return;
    setAdvancedStatsState(current => ({ ...current, loading: true, error: "" }));
    try {
      const params = new URLSearchParams({ days: String(days) });
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/stats?" + params.toString(), { credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des statistiques impossible (" + response.status + ")");
      setAdvancedStatsState({ loading: false, error: "", days, data });
    } catch (error) {
      setAdvancedStatsState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les statistiques." }));
    }
  }

  async function loadCommunity() {
    if (!selectedGuild) return;
    setCommunityState(current => ({ ...current, loading: true, error: "", success: "" }));
    try {
      const base = "/api/exora/guild/" + encodeURIComponent(selectedGuild.id);
      const requests = await Promise.all([
        fetch(base + "/birthdays", { credentials: "same-origin", cache: "no-store" }),
        fetch(base + "/events", { credentials: "same-origin", cache: "no-store" }),
        fetch(base + "/levels?page=1&limit=10&sort=level", { credentials: "same-origin", cache: "no-store" }),
        fetch(base + "/levels?page=1&limit=10&sort=xp", { credentials: "same-origin", cache: "no-store" }),
        fetch(base + "/levels?page=1&limit=10&sort=messages", { credentials: "same-origin", cache: "no-store" }),
        fetch(base + "/levels?page=1&limit=10&sort=wins", { credentials: "same-origin", cache: "no-store" }),
        fetch(base + "/members?page=1&limit=100", { credentials: "same-origin", cache: "no-store" }),
      ]);
      const data = await Promise.all(requests.map(response => response.json().catch(() => ({}))));
      for (let i = 0; i < requests.length; i++) if (!requests[i].ok || !data[i].ok) throw new Error(data[i].error || "Chargement communautaire impossible.");
      setCommunityState(current => ({ ...current, loading: false, error: "", birthdays: data[0].birthdays || [], birthdayConfig: data[0].config || current.birthdayConfig, channels: data[0].channels || [], events: data[1].events || [], xpLeaders: data[2].members || [], rawXpLeaders: data[3].members || [], activityLeaders: data[4].members || [], winsLeaders: data[5].members || [], members: data[6].members || [] }));
    } catch (error) { setCommunityState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger la communauté." })); }
  }


  async function loadCustomCommands() {
    if (!selectedGuild) return;
    setCustomCommandsState(current => ({ ...current, loading: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/custom-commands", { credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des commandes personnalisées impossible.");
      setCustomCommandsState(current => ({ ...current, loading: false, error: "", prefix: data.prefix ?? "!", commands: data.commands || [], variables: data.variables || [] }));
    } catch (error) {
      setCustomCommandsState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les commandes." }));
    }
  }

  async function saveCustomPrefix(event) {
    event.preventDefault();
    if (!selectedGuild || customCommandsState.saving) return;
    setCustomCommandsState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/custom-commands", {
        method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prefix: customCommandsState.prefix }), cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement du préfixe impossible.");
      setCustomCommandsState(current => ({ ...current, saving: false, prefix: data.prefix, success: "Préfixe enregistré pour ce serveur.", error: "" }));
    } catch (error) {
      setCustomCommandsState(current => ({ ...current, saving: false, error: error.message || "Impossible d'enregistrer le préfixe." }));
    }
  }

  async function submitCustomCommand(event) {
    event.preventDefault();
    if (!selectedGuild || customCommandsState.saving) return;
    setCustomCommandsState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const editing = Boolean(customCommandForm.id);
      const url = "/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/custom-commands" + (editing ? "/" + encodeURIComponent(customCommandForm.id) : "");
      const response = await fetch(url, {
        method: editing ? "PATCH" : "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: customCommandForm.name, response: customCommandForm.response, enabled: customCommandForm.enabled }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement de la commande impossible.");
      setCustomCommandForm({ id: "", name: "", response: "", enabled: true });
      await loadCustomCommands();
      setCustomCommandsState(current => ({ ...current, saving: false, success: editing ? "Commande modifiée." : "Commande créée.", error: "" }));
    } catch (error) {
      setCustomCommandsState(current => ({ ...current, saving: false, error: error.message || "Impossible d'enregistrer la commande." }));
    }
  }

  function editCustomCommand(command) {
    setCustomCommandForm({ id: command.id, name: command.name, response: command.response, enabled: command.enabled });
    setCustomCommandsState(current => ({ ...current, error: "", success: "Modification de la commande « " + command.name + " »." }));
  }

  async function toggleCustomCommand(command) {
    if (!selectedGuild || customCommandsState.saving) return;
    setCustomCommandsState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/custom-commands/" + encodeURIComponent(command.id), {
        method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: command.name, response: command.response, enabled: !command.enabled }), cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Modification impossible.");
      await loadCustomCommands();
      setCustomCommandsState(current => ({ ...current, saving: false, success: command.enabled ? "Commande désactivée." : "Commande activée.", error: "" }));
    } catch (error) {
      setCustomCommandsState(current => ({ ...current, saving: false, error: error.message || "Impossible de modifier la commande." }));
    }
  }

  async function deleteCustomCommand(command) {
    if (!selectedGuild || customCommandsState.saving || !window.confirm("Supprimer la commande « " + command.name + " » ?")) return;
    setCustomCommandsState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/custom-commands/" + encodeURIComponent(command.id), { method: "DELETE", credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Suppression impossible.");
      setCustomCommandsState(current => ({ ...current, saving: false, commands: current.commands.filter(item => item.id !== command.id), success: "Commande supprimée.", error: "" }));
      if (customCommandForm.id === command.id) setCustomCommandForm({ id: "", name: "", response: "", enabled: true });
    } catch (error) {
      setCustomCommandsState(current => ({ ...current, saving: false, error: error.message || "Impossible de supprimer la commande." }));
    }
  }


  async function loadWordReactions() {
    if (!selectedGuild) return;
    setWordReactionsState(current => ({ ...current, loading: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/word-reactions", { credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des réactions de mots impossible.");
      setWordReactionsState(current => ({ ...current, loading: false, rules: data.rules || [], error: "" }));
    } catch (error) {
      setWordReactionsState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les règles." }));
    }
  }

  async function loadSocial() {
    if (!selectedGuild) return;
    setSocialState(current => ({ ...current, loading: true, error: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/social", { credentials: "same-origin", cache: "no-store" });
      const raw = await response.text();
      let data = {};
      try { data = raw ? JSON.parse(raw) : {}; } catch {
        throw new Error("Réponse invalide du serveur social (HTTP " + response.status + "). Vérifie le déploiement Cloudflare et le bot Orion.");
      }
      if (!response.ok || !data.ok) {
        const detail = data.error || data.message || ("HTTP " + response.status);
        throw new Error("Chargement social impossible : " + detail);
      }
      setSocialState(current => ({ ...current, loading: false, accounts: data.accounts || {}, settings: data.settings || {}, channels: data.channels || [], roles: data.roles || [], moduleEnabled: data.module_enabled !== false, error: "" }));
    } catch (error) {
      setSocialState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les connexions sociales." }));
    }
  }

  async function connectSocial(provider) {
    setSocialState(current => ({ ...current, busyProvider: provider, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/social/" + provider + "/start", { method: "POST", credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok || !data.authorize_url) throw new Error(data.error || "Impossible de démarrer la connexion.");
      window.location.assign(data.authorize_url);
    } catch (error) {
      setSocialState(current => ({ ...current, busyProvider: "", error: error.message || "Connexion impossible." }));
    }
  }

  async function disconnectSocial(provider) {
    if (!window.confirm("Déconnecter ton compte " + provider + " d'Exora ?")) return;
    setSocialState(current => ({ ...current, busyProvider: provider, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/social/" + provider, { method: "DELETE", credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Déconnexion impossible.");
      await loadSocial();
      setSocialState(current => ({ ...current, busyProvider: "", success: "Compte " + provider + " déconnecté." }));
    } catch (error) {
      setSocialState(current => ({ ...current, busyProvider: "", error: error.message || "Déconnexion impossible." }));
    }
  }

  function updateSocialDraft(provider, key, value) {
    setSocialState(current => ({ ...current, settings: { ...current.settings, [provider]: { ...(current.settings[provider] || {}), [key]: value } } }));
  }

  async function saveSocialSetting(provider) {
    if (!selectedGuild) return;
    const draft = socialState.settings[provider] || {};
    setSocialState(current => ({ ...current, busyProvider: provider, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/social", {
        method: "PUT", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, enabled: draft.enabled === true, channel_id: draft.channel_id || "", message_template: draft.message_template || "", ping_role_id: draft.ping_role_id || "" }), cache: "no-store"
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement de la configuration impossible.");
      await loadSocial();
      setSocialState(current => ({ ...current, busyProvider: "", success: "Configuration " + provider + " enregistrée." }));
    } catch (error) {
      setSocialState(current => ({ ...current, busyProvider: "", error: error.message || "Enregistrement impossible." }));
    }
  }

  async function submitWordReaction(event) {
    event.preventDefault();
    if (!selectedGuild || wordReactionsState.saving) return;
    setWordReactionsState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const editing = Boolean(wordReactionForm.id);
      const url = "/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/word-reactions" + (editing ? "/" + encodeURIComponent(wordReactionForm.id) : "");
      const response = await fetch(url, { method: editing ? "PATCH" : "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trigger: wordReactionForm.trigger, action: wordReactionForm.action, emoji: wordReactionForm.emoji, response: wordReactionForm.response, match_mode: wordReactionForm.match_mode, enabled: wordReactionForm.enabled }), cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement de la règle impossible.");
      setWordReactionForm({ id: "", trigger: "", action: "reaction", emoji: "👀", response: "", match_mode: "contains", enabled: true });
      await loadWordReactions();
      setWordReactionsState(current => ({ ...current, saving: false, success: editing ? "Règle modifiée." : "Règle créée.", error: "" }));
    } catch (error) {
      setWordReactionsState(current => ({ ...current, saving: false, error: error.message || "Impossible d'enregistrer la règle." }));
    }
  }

  function editWordReaction(rule) {
    setWordReactionForm({ id: rule.id, trigger: rule.trigger, action: rule.action, emoji: rule.emoji || "👀", response: rule.response || "", match_mode: rule.match_mode || "contains", enabled: rule.enabled });
    setWordReactionsState(current => ({ ...current, error: "", success: "Modification de la règle « " + rule.trigger + " »." }));
  }

  async function toggleWordReaction(rule) {
    if (!selectedGuild || wordReactionsState.saving) return;
    setWordReactionsState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/word-reactions/" + encodeURIComponent(rule.id), { method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trigger: rule.trigger, action: rule.action, emoji: rule.emoji, response: rule.response, match_mode: rule.match_mode, enabled: !rule.enabled }), cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Modification impossible.");
      await loadWordReactions();
      setWordReactionsState(current => ({ ...current, saving: false, success: rule.enabled ? "Règle désactivée." : "Règle activée.", error: "" }));
    } catch (error) {
      setWordReactionsState(current => ({ ...current, saving: false, error: error.message || "Impossible de modifier la règle." }));
    }
  }

  async function deleteWordReaction(rule) {
    if (!selectedGuild || wordReactionsState.saving || !window.confirm("Supprimer la règle « " + rule.trigger + " » ?")) return;
    setWordReactionsState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/word-reactions/" + encodeURIComponent(rule.id), { method: "DELETE", credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Suppression impossible.");
      setWordReactionsState(current => ({ ...current, saving: false, rules: current.rules.filter(item => item.id !== rule.id), success: "Règle supprimée.", error: "" }));
      if (wordReactionForm.id === rule.id) setWordReactionForm({ id: "", trigger: "", action: "reaction", emoji: "👀", response: "", match_mode: "contains", enabled: true });
    } catch (error) {
      setWordReactionsState(current => ({ ...current, saving: false, error: error.message || "Impossible de supprimer la règle." }));
    }
  }

  function editBirthday(item) {
    setBirthdayForm({ user_id: item.user_id, birth_date: item.birth_date });
    setCommunityState(current => ({ ...current, success: "Modification de l'anniversaire de " + item.username + ".", error: "" }));
  }

  async function saveBirthday(event) {
    event.preventDefault();
    if (!selectedGuild || communityState.saving) return;
    setCommunityState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/birthdays", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(birthdayForm), cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement impossible.");
      setBirthdayForm({ user_id: "", birth_date: "" });
      await loadCommunity();
      setCommunityState(current => ({ ...current, saving: false, success: "Anniversaire enregistré." }));
    } catch (error) { setCommunityState(current => ({ ...current, saving: false, error: error.message || "Erreur d'enregistrement." })); }
  }

  async function deleteBirthday(userId) {
    if (!selectedGuild || !window.confirm("Supprimer cet anniversaire ?")) return;
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/birthdays/" + encodeURIComponent(userId), { method: "DELETE", credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Suppression impossible.");
      setCommunityState(current => ({ ...current, birthdays: current.birthdays.filter(item => item.user_id !== userId), success: "Anniversaire supprimé.", error: "" }));
    } catch (error) { setCommunityState(current => ({ ...current, error: error.message || "Suppression impossible." })); }
  }

  async function saveBirthdayConfig(event) {
    event.preventDefault();
    if (!selectedGuild || communityState.saving) return;
    setCommunityState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/birthdays", { method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(communityState.birthdayConfig), cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Configuration impossible.");
      setCommunityState(current => ({ ...current, saving: false, success: "Annonce d'anniversaire enregistrée.", error: "" }));
    } catch (error) { setCommunityState(current => ({ ...current, saving: false, error: error.message || "Enregistrement impossible." })); }
  }

  async function createCommunityEvent(event) {
    event.preventDefault();
    if (!selectedGuild || communityState.saving) return;
    setCommunityState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const isEditingRunningEvent = eventEditingId && eventEditingStatus.toLowerCase().includes("active");
      const payload = isEditingRunningEvent
        ? { name: eventForm.name, description: eventForm.description, location: eventForm.location }
        : { ...eventForm, start_time: new Date(eventForm.start_time).toISOString(), end_time: new Date(eventForm.end_time).toISOString() };
      const eventUrl = "/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/events" + (eventEditingId ? "/" + encodeURIComponent(eventEditingId) : "");
      const response = await fetch(eventUrl, { method: eventEditingId ? "PATCH" : "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Création impossible.");
      setEventForm({ name: "", description: "", location: "", start_time: "", end_time: "" });
      const wasEditing = Boolean(eventEditingId);
      setEventEditingId("");
      setEventEditingStatus("");
      await loadCommunity();
      setCommunityState(current => ({ ...current, saving: false, success: wasEditing ? "Événement Discord modifié." : "Événement Discord créé.", error: "" }));
    } catch (error) { setCommunityState(current => ({ ...current, saving: false, error: error.message || "Création impossible." })); }
  }

  function editCommunityEvent(item) {
    const toLocalInput = value => {
      if (!value) return "";
      const date = new Date(value);
      return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    };
    setEventEditingId(item.id);
    setEventEditingStatus(String(item.status || ""));
    setEventForm({ name: item.name || "", description: item.description || "", location: item.location || "", start_time: toLocalInput(item.start_time), end_time: toLocalInput(item.end_time) });
    setCommunityState(current => ({ ...current, success: "Modification de l'événement « " + item.name + " ».", error: "" }));
  }

  function resetEventEditor() {
    setEventEditingId("");
    setEventEditingStatus("");
    setEventForm({ name: "", description: "", location: "", start_time: "", end_time: "" });
  }

  async function cancelCommunityEvent(event) {
    const isRunning = String(event?.status || "").toLowerCase().includes("active");
    const actionLabel = isRunning ? "Terminer" : "Annuler";
    if (!selectedGuild || !event?.id || !window.confirm(actionLabel + " cet événement Discord ?")) return;
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/events/" + encodeURIComponent(event.id), { method: "DELETE", credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || actionLabel + " impossible.");
      await loadCommunity();
      setCommunityState(current => ({ ...current, success: data.action === "completed" ? "Événement terminé." : "Événement annulé.", error: "" }));
    } catch (error) { setCommunityState(current => ({ ...current, error: error.message || actionLabel + " impossible." })); }
  }

  async function loadModerationLogs() {
    if (!selectedGuild) return;
    setModerationLogsState(current => ({ ...current, loading: true, error: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/moderation/logs", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des logs impossible (" + response.status + ")");
      setModerationLogsState({ loading: false, error: "", logs: data.logs || [], total: Number(data.total || 0) });
    } catch (error) {
      setModerationLogsState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les logs." }));
    }
  }

  async function loadModerationInfractions() {
    if (!selectedGuild) return;
    setModerationInfractionsState(current => ({ ...current, loading: true, error: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/moderation/infractions", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des infractions impossible (" + response.status + ")");
      setModerationInfractionsState({
        loading: false,
        error: "",
        infractions: data.infractions || [],
        total: Number(data.total || 0),
        membersAffected: Number(data.members_affected || 0),
      });
    } catch (error) {
      setModerationInfractionsState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les infractions." }));
    }
  }

  async function loadAutomaticActions() {
    if (!selectedGuild) return;
    setAutomaticActionsState(current => ({ ...current, loading: true, error: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/moderation/automatic-actions", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des actions automatiques impossible (" + response.status + ")");
      setAutomaticActionsState({ loading: false, error: "", events: data.events || [], total: Number(data.total || 0) });
    } catch (error) {
      setAutomaticActionsState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les actions automatiques." }));
    }
  }

  async function saveLevelConfig(patch) {
    if (!selectedGuild || levelsState.saving) return;
    setLevelsState(current => ({ ...current, saving: true, error: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/levels/config", {
        method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch), cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement des paramètres impossible.");
      setLevelsState(current => ({ ...current, saving: false, config: { ...current.config, ...data.config } }));
    } catch (error) {
      setLevelsState(current => ({ ...current, saving: false, error: error.message || "Impossible d'enregistrer les paramètres." }));
    }
  }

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
      const statsResponse = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/stats", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const stats = await statsResponse.json().catch(() => ({}));
      if (!statsResponse.ok || !stats.ok) throw new Error(stats.error || "Chargement des statistiques impossible (" + statsResponse.status + ")");
      setApiState({ loading: false, error: "", data: { ...data, stats } });
      setServerConfigState({ saving: false, error: "", success: "", config: data.config?.server || {} });
      setWelcomeEditorState(current => ({
        ...current, saving: false, error: "", success: "",
        welcome_enabled: data.config?.server?.welcome_enabled !== false,
        welcome_title: data.config?.server?.welcome_title || current.welcome_title,
        welcome_description: data.config?.server?.welcome_description || current.welcome_description,
        welcome_footer: data.config?.server?.welcome_footer || current.welcome_footer,
        welcome_image_url: data.config?.server?.welcome_image_url ?? current.welcome_image_url,
        departure_enabled: data.config?.server?.departure_enabled !== false,
        departure_title: data.config?.server?.departure_title || current.departure_title,
        departure_description: data.config?.server?.departure_description || current.departure_description,
      }));
      const ticketSettings = data.config?.module_settings?.tickets_enabled || {};
      const ticketDb = data.config?.tickets || {};
      const ticketEmbed = data.config?.embeds?.ticket || {};
      setTicketsState({
        saving: false, deploying: false, error: "", success: "",
        panel_channel: String(ticketDb.panel_channel ?? ticketSettings.panel_channel ?? ""),
        support_role: String(ticketDb.support_role ?? ticketSettings.support_role ?? ""),
        log_channel: String(ticketDb.log_channel ?? ticketSettings.log_channel ?? ""),
        title: ticketEmbed.title || "🎫 Support — Ouvrir un Ticket",
        description: ticketEmbed.description || "Explique ta demande clairement : l’équipe te répondra dès que possible.",
        color: ticketEmbed.color || "#06b6d4",
        footer: ticketEmbed.footer || "Exora • Centre d’Assistance",
        counter: Number(ticketDb.counter || 0),
      });
      await loadMembers({ page: 1, query: "", roleId: "" });
      await loadLevels({ page: 1, query: "", sort: "level" });
    } catch (error) {
      setApiState({ loading: false, error: error.message || "Impossible de joindre Exora.", data: null });
    }
  }


  async function saveServerConfig(event) {
    event.preventDefault();
    if (!selectedGuild || serverConfigState.saving) return;
    const values = new FormData(event.currentTarget);
    const channelValue = key => String(values.get(key) || "") || null;
    const payload = {
      welcome_channel: channelValue("welcome_channel"),
      log_channel: channelValue("log_channel"),
      mod_channel: channelValue("mod_channel"),
      level_channel: channelValue("level_channel"),
      ticket_channel: channelValue("ticket_channel"),
      auto_role: channelValue("auto_role"),
      nsfw_filter: values.has("nsfw_filter"),
      anti_bot: values.has("anti_bot"),
      xp_enabled: values.has("xp_enabled"),
    };
    setServerConfigState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/server-config", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ server_config: payload }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement de la configuration impossible.");
      setServerConfigState({ saving: false, error: "", success: "La configuration du serveur a bien été enregistrée.", config: data.server_config || payload });
      setApiState(current => ({
        ...current,
        data: { ...current.data, config: { ...current.data.config, server: data.server_config || payload } },
      }));
    } catch (error) {
      setServerConfigState(current => ({ ...current, saving: false, error: error.message || "Impossible d'enregistrer la configuration." }));
    }
  }


  async function saveWelcomeMessages(event) {
    event.preventDefault();
    if (!selectedGuild || welcomeEditorState.saving) return;
    const fields = welcomeTab === "welcome"
      ? ["welcome_enabled", "welcome_title", "welcome_description", "welcome_footer", "welcome_image_url"]
      : ["departure_enabled", "departure_title", "departure_description"];
    const payload = Object.fromEntries(fields.map(key => [key, welcomeEditorState[key]]));
    setWelcomeEditorState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/server-config", {
        method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ server_config: payload }), cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement des messages impossible.");
      setWelcomeEditorState(current => ({ ...current, saving: false, error: "", success: "Les messages ont bien été enregistrés." }));
      setServerConfigState(current => ({ ...current, config: { ...current.config, ...(data.server_config || payload) } }));
      setApiState(current => ({ ...current, data: { ...current.data, config: { ...current.data.config, server: { ...current.data.config.server, ...(data.server_config || payload) } } } }));
    } catch (error) {
      setWelcomeEditorState(current => ({ ...current, saving: false, error: error.message || "Impossible d'enregistrer les messages." }));
    }
  }

  function updateWelcomeField(key, value) {
    setWelcomeEditorState(current => ({ ...current, [key]: value, success: "", error: "" }));
  }

  async function saveTicketsConfig(event) {
    event.preventDefault();
    if (!selectedGuild || ticketsState.saving) return;
    const values = new FormData(event.currentTarget);
    const ticketSettings = {
      panel_channel: String(values.get("panel_channel") || ""),
      support_role: String(values.get("support_role") || ""),
      log_channel: String(values.get("log_channel") || ""),
    };
    const ticketEmbed = {
      title: ticketsState.title,
      description: ticketsState.description,
      color: ticketsState.color,
      footer: ticketsState.footer,
    };
    setTicketsState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const settingsResponse = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/config", {
        method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ module_settings: { tickets_enabled: ticketSettings } }), cache: "no-store",
      });
      const settingsData = await settingsResponse.json().catch(() => ({}));
      if (!settingsResponse.ok || !settingsData.ok) throw new Error(settingsData.error || "Enregistrement des paramètres de tickets impossible.");
      const embedResponse = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/config", {
        method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ embeds: { ticket: ticketEmbed } }), cache: "no-store",
      });
      const embedData = await embedResponse.json().catch(() => ({}));
      if (!embedResponse.ok || !embedData.ok) throw new Error(embedData.error || "Les paramètres sont enregistrés, mais l’embed n’a pas pu être sauvegardé.");
      setTicketsState(current => ({ ...current, ...ticketSettings, saving: false, error: "", success: "La configuration des tickets a bien été enregistrée." }));
      setApiState(current => ({ ...current, data: { ...current.data, config: {
        ...current.data.config,
        module_settings: settingsData.config || current.data.config.module_settings,
        embeds: embedData.config || current.data.config.embeds,
      }}}));
    } catch (error) {
      setTicketsState(current => ({ ...current, saving: false, error: error.message || "Impossible d’enregistrer la configuration des tickets." }));
    }
  }

  async function deployTicketPanel() {
    if (!selectedGuild || ticketsState.deploying) return;
    setTicketsState(current => ({ ...current, deploying: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/tickets/deploy", {
        method: "POST", credentials: "same-origin", cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Impossible de publier le panneau.");
      setTicketsState(current => ({ ...current, deploying: false, error: "", success: "Panneau publié dans le salon configuré." }));
    } catch (error) {
      setTicketsState(current => ({ ...current, deploying: false, error: error.message || "Impossible de publier le panneau." }));
    }
  }

  async function loadTicketTranscripts() {
    if (!selectedGuild) return;
    setTranscriptsState(current => ({ ...current, loading: true, error: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/tickets/transcripts", {
        credentials: "same-origin", cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des transcriptions impossible.");
      setTranscriptsState(current => ({ ...current, loading: false, error: "", transcripts: data.transcripts || [] }));
    } catch (error) {
      setTranscriptsState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les transcriptions." }));
    }
  }

  async function loadCaptchaConfig() {
    if (!selectedGuild) return;
    setCaptchaState(current => ({ ...current, loading: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/captcha", { credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement de la configuration CAPTCHA impossible.");
      setCaptchaState(current => ({ ...current, loading: false, error: "", config: {
        enabled: data.config?.enabled !== false,
        verification_channel_id: data.config?.verification_channel_id ? String(data.config.verification_channel_id) : "",
        role_id: data.config?.role_id ? String(data.config.role_id) : "",
        timeout_seconds: Number(data.config?.timeout_seconds || 120),
        max_attempts: Number(data.config?.max_attempts || 3),
        honeypot_channel_id: data.config?.honeypot_channel_id ? String(data.config.honeypot_channel_id) : "",
        logs_channel_id: data.config?.logs_channel_id ? String(data.config.logs_channel_id) : "",
        public_guild_id: data.config?.public_guild_id ? String(data.config.public_guild_id) : "",
        owner_user_id: data.config?.owner_user_id ? String(data.config.owner_user_id) : "",
        auto_verify_public: data.config?.auto_verify_public !== false,
      }, channels: data.channels || [], roles: data.roles || [] }));
    } catch (error) {
      setCaptchaState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger le CAPTCHA." }));
    }
  }

  function updateCaptchaField(key, value) {
    setCaptchaState(current => ({ ...current, config: { ...current.config, [key]: value }, success: "" }));
  }

  async function saveCaptchaConfig(event) {
    event.preventDefault();
    if (!selectedGuild || captchaState.saving) return;
    setCaptchaState(current => ({ ...current, saving: true, error: "", success: "" }));
    const config = captchaState.config;
    const payload = {
      enabled: Boolean(config.enabled),
      verification_channel_id: config.verification_channel_id || null,
      role_id: config.role_id || null,
      timeout_seconds: Number(config.timeout_seconds),
      max_attempts: Number(config.max_attempts),
      honeypot_channel_id: config.honeypot_channel_id || null,
      logs_channel_id: config.logs_channel_id || null,
      public_guild_id: config.public_guild_id || null,
      owner_user_id: config.owner_user_id || null,
      auto_verify_public: Boolean(config.auto_verify_public),
    };
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/captcha", {
        method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement de la configuration CAPTCHA impossible.");
      setCaptchaState(current => ({ ...current, saving: false, success: "Configuration CAPTCHA enregistrée pour ce serveur.", error: "" }));
    } catch (error) {
      setCaptchaState(current => ({ ...current, saving: false, error: error.message || "Impossible d'enregistrer la configuration." }));
    }
  }


  async function loadReactionRoles() {
    if (!selectedGuild) return;
    setReactionRolesState(current => ({ ...current, loading: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/reaction-roles", { credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des rôles par boutons impossible.");
      setReactionRolesState({ loading: false, saving: false, deploying: "", error: "", success: "", panels: data.panels || [], channels: data.channels || [], roles: data.roles || [] });
    } catch (error) {
      setReactionRolesState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les rôles par boutons." }));
    }
  }

  function openReactionRoleEditor(panel = null) {
    setReactionRolesState(current => ({ ...current, error: "", success: "" }));
    setReactionRoleEditor({
      open: true, mode: panel ? "edit" : "create", panelId: panel?.id || "",
      title: panel?.title || "🎭 Choix des rôles",
      description: panel?.description || "Clique sur les boutons ci-dessous pour recevoir ou retirer les rôles de ton choix.",
      footer: panel?.footer || "", color: panel?.color || "#5865F2",
      channel_id: String(panel?.channel_id || reactionRolesState.channels[0]?.id || ""),
      content: panel?.content || "", mention_everyone: Boolean(panel?.mention_everyone),
      roles: (panel?.roles || []).map(item => ({ role_id: String(item.role_id || ""), label: item.label || "", emoji: item.emoji || "" })),
    });
  }

  function updateReactionRoleEditor(key, value) {
    setReactionRoleEditor(current => ({ ...current, [key]: value }));
  }
  function addReactionRoleEntry() {
    setReactionRoleEditor(current => ({ ...current, roles: [...current.roles, { role_id: "", label: "", emoji: "" }] }));
  }
  function updateReactionRoleEntry(index, patch) {
    setReactionRoleEditor(current => ({ ...current, roles: current.roles.map((item, i) => i === index ? { ...item, ...patch } : item) }));
  }
  function removeReactionRoleEntry(index) {
    setReactionRoleEditor(current => ({ ...current, roles: current.roles.filter((_, i) => i !== index) }));
  }

  async function saveReactionRolePanel(event) {
    event.preventDefault();
    if (!selectedGuild || reactionRolesState.saving) return;
    if (!reactionRoleEditor.channel_id) {
      setReactionRolesState(current => ({ ...current, error: "Choisis le salon dans lequel publier le panel." }));
      return;
    }
    const roles = reactionRoleEditor.roles.filter(item => item.role_id).map(item => ({ role_id: String(item.role_id), label: item.label.trim(), emoji: item.emoji.trim() }));
    const payload = {
      title: reactionRoleEditor.title.trim(), description: reactionRoleEditor.description,
      footer: reactionRoleEditor.footer, color: reactionRoleEditor.color,
      channel_id: reactionRoleEditor.channel_id, content: reactionRoleEditor.content,
      mention_everyone: reactionRoleEditor.mention_everyone, roles,
    };
    setReactionRolesState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const editing = reactionRoleEditor.mode === "edit" && reactionRoleEditor.panelId;
      const url = "/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/reaction-roles" + (editing ? "/" + encodeURIComponent(reactionRoleEditor.panelId) : "");
      const response = await fetch(url, { method: editing ? "PATCH" : "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement du panel impossible.");
      setReactionRoleEditor(current => ({ ...current, open: false }));
      await loadReactionRoles();
      setReactionRolesState(current => ({ ...current, saving: false, success: editing ? "Panel modifié. Publie-le pour appliquer les changements sur Discord." : "Panel créé. Tu peux maintenant le publier sur Discord.", error: "" }));
    } catch (error) {
      setReactionRolesState(current => ({ ...current, saving: false, error: error.message || "Impossible d'enregistrer le panel." }));
    }
  }

  async function deployReactionRolePanel(panel) {
    if (!selectedGuild || reactionRolesState.deploying) return;
    setReactionRolesState(current => ({ ...current, deploying: panel.id, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/reaction-roles/" + encodeURIComponent(panel.id) + "/deploy", { method: "POST", credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Publication du panel impossible.");
      await loadReactionRoles();
      setReactionRolesState(current => ({ ...current, deploying: "", success: "Panel publié sur Discord (" + Number(data.published_messages || 1) + " message(s)).", error: "" }));
    } catch (error) {
      setReactionRolesState(current => ({ ...current, deploying: "", error: error.message || "Impossible de publier le panel." }));
    }
  }

  async function deleteReactionRolePanel(panel) {
    if (!selectedGuild || !panel) return;
    if (!window.confirm("Supprimer le panel « " + panel.title + " » et ses messages Discord ?")) return;
    setReactionRolesState(current => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/reaction-roles/" + encodeURIComponent(panel.id), { method: "DELETE", credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Suppression du panel impossible.");
      setReactionRolesState(current => ({ ...current, saving: false, panels: current.panels.filter(item => item.id !== panel.id), success: "Panel supprimé.", error: "" }));
    } catch (error) {
      setReactionRolesState(current => ({ ...current, saving: false, error: error.message || "Impossible de supprimer le panel." }));
    }
  }

  async function loadGiveaways() {
    if (!selectedGuild) return;
    setGiveawaysState(current => ({ ...current, loading: true, error: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/giveaways", {
        credentials: "same-origin", cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Chargement des giveaways impossible.");
      setGiveawaysState({
        loading: false, error: "", active: data.active || [], history: data.history || [],
        enabled: data.enabled !== false,
        stats: data.stats || { active_count: 0, ended_count: 0, participants_active: 0 },
      });
    } catch (error) {
      setGiveawaysState(current => ({ ...current, loading: false, error: error.message || "Impossible de charger les giveaways." }));
    }
  }


  function toLocalDateTime(timestamp) {
    const date = timestamp ? new Date(Number(timestamp) * 1000) : new Date(Date.now() + 86400000);
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }

  async function submitGiveawayForm(event) {
    event.preventDefault();
    if (!selectedGuild || giveawayEditor.saving) return;
    const values = new FormData(event.currentTarget);
    const endTime = Math.floor(new Date(String(values.get("end_time") || "")).getTime() / 1000);
    if (!Number.isFinite(endTime)) { setGiveawayEditor(c => ({ ...c, error: "Choisis une date de fin valide." })); return; }
    const payload = {
      name: String(values.get("name") || "").trim(),
      reward: String(values.get("reward") || "").trim(),
      description: String(values.get("description") || "").trim(),
      channel_id: String(values.get("channel_id") || ""),
      winner_count: Number(values.get("winner_count") || 1), end_time: endTime,
    };
    setGiveawayEditor(c => ({ ...c, saving: true, error: "" }));
    try {
      const editing = giveawayEditor.mode === "edit" && giveawayEditor.item;
      const url = "/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/giveaways" + (editing ? "/" + encodeURIComponent(giveawayEditor.item.id) : "");
      const response = await fetch(url, { method: editing ? "PATCH" : "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement du concours impossible.");
      setGiveawayEditor({ open: false, mode: "create", item: null, saving: false, error: "" });
      await loadGiveaways();
    } catch (error) { setGiveawayEditor(c => ({ ...c, saving: false, error: error.message || "Impossible d'enregistrer le concours." })); }
  }

  async function endGiveaway(item) {
    if (!selectedGuild || !item || !window.confirm("Terminer maintenant « " + item.name + " » et tirer au sort les gagnants ?")) return;
    setGiveawayEditor(c => ({ ...c, saving: true, error: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/giveaways/" + encodeURIComponent(item.id) + "/end", { method: "POST", credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Clôture du concours impossible.");
      await loadGiveaways();
    } catch (error) { setGiveawaysState(c => ({ ...c, error: error.message || "Impossible de terminer le concours." })); }
    finally { setGiveawayEditor(c => ({ ...c, saving: false })); }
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

  async function saveModerationSettings(event) {
    event.preventDefault();
    if (!selectedGuild || !apiState.data || savingModeration) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const alertChannel = String(values.get("alert_channel_id") || "");
    const payload = {
      mod_logs: {
        log_channel_id: String(values.get("log_channel_id") || ""),
        include_ai_logs: values.has("include_ai_logs"),
      },
      anti_raid: {
        enabled: values.has("anti_raid_enabled"),
        join_limit: Number(values.get("raid_join_limit")),
        window_sec: Number(values.get("raid_window_sec")),
        alert_channel_id: alertChannel,
      },
      anti_spam: {
        enabled: values.has("anti_spam_enabled"),
        msg_limit: Number(values.get("spam_msg_limit")),
        window_sec: Number(values.get("spam_window_sec")),
        delete_msg: values.has("spam_delete_msg"),
        alert_channel_id: alertChannel,
      },
      anti_pub: {
        enabled: values.has("anti_pub_enabled"),
        allow_staff: values.has("anti_pub_allow_staff"),
        delete_msg: values.has("anti_pub_delete_msg"),
        alert_channel_id: alertChannel,
      },
    };
    setSavingModeration(true);
    setModerationMessage("");
    setApiState(current => ({ ...current, error: "" }));
    try {
      const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/config", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ module_settings: payload }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Enregistrement impossible (" + response.status + ")");
      setApiState(current => ({
        ...current,
        data: {
          ...current.data,
          config: {
            ...current.data.config,
            module_settings: data.config,
            security: data.security,
          },
        },
      }));
      setModerationMessage("Les paramètres de modération ont bien été enregistrés sur Exora.");
    } catch (error) {
      setApiState(current => ({ ...current, error: error.message || "Impossible d'enregistrer la modération." }));
    } finally {
      setSavingModeration(false);
    }
  }

  const moduleLabels = {
    ship: ["Ship", "Commande /ship : calcule la compatibilité entre deux membres avec un pourcentage, une barre de cœurs et un verdict.", "Divertissement"],
    ai_auto_reply: ["Réponses IA", "Réponses automatiques de l'assistant Exora.", "Intelligence artificielle"],
    ai_nsfw_guard: ["Protection IA", "Détection et protection contre les contenus inappropriés.", "Intelligence artificielle"],
    mod_logs: ["Logs de modération", "Historique des actions et événements de modération.", "Modération"],
    tickets_enabled: ["Tickets", "Système de support et de tickets.", "Communauté"],
    giveaways_enabled: ["Giveaways", "Organisation de concours et tirages au sort.", "Communauté"],
    youtube_alerts: ["Notifications sociales", "Centralise les notifications YouTube, Twitch et Reddit dans Discord.", "Notifications"],
    anti_raid: ["Anti-raid", "Protection contre les arrivées massives.", "Sécurité"],
    anti_spam: ["Anti-spam", "Protection contre les messages répétitifs.", "Sécurité"],
    anti_pub: ["Anti-publicité", "Filtrage des publicités et invitations.", "Sécurité"],
    reaction_roles: ["Rôles réactions", "Attribution de rôles via les réactions.", "Communauté"],
    birthdays: ["Anniversaires", "Annonces automatiques des anniversaires.", "Communauté"],
    temp_voice: ["Salons vocaux temporaires", "Création automatique de salons vocaux.", "Communauté"],
  };

  const moduleEntries = Object.entries(apiState.data?.config?.modules || {});
  const enabledModulesCount = moduleEntries.filter(([, enabled]) => !!enabled).length;
  const filteredModules = moduleEntries.filter(([key, enabled]) => {
    const info = moduleLabels[key] || [key.replaceAll("_", " "), "Paramètre de module Exora.", "Autres"];
    const query = moduleSearch.trim().toLocaleLowerCase("fr");
    const matchesSearch = !query || [key, ...info].some(value => String(value).toLocaleLowerCase("fr").includes(query));
    const matchesFilter = moduleFilter === "all" ||
      (moduleFilter === "enabled" && !!enabled) ||
      (moduleFilter === "disabled" && !enabled) ||
      (moduleFilter === info[2]);
    return matchesSearch && matchesFilter;
  });

  const filteredInfractions = moderationInfractionsState.infractions.filter(entry => {
    const query = infractionsQuery.trim().toLocaleLowerCase("fr");
    if (!query) return true;
    return [entry.member, entry.member_id, entry.moderator, entry.moderator_id, entry.reason]
      .some(value => String(value || "").toLocaleLowerCase("fr").includes(query));
  });

  const filteredAutomaticActions = automaticActionsState.events.filter(entry => {
    const query = automaticActionsQuery.trim().toLocaleLowerCase("fr");
    const matchesQuery = !query || [entry.system, entry.member, entry.member_id, entry.reason, entry.action, entry.channel, entry.details]
      .some(value => String(value || "").toLocaleLowerCase("fr").includes(query));
    return matchesQuery && (automaticActionsFilter === "all" || entry.system === automaticActionsFilter);
  });
  const automaticActionsCounts = automaticActionsState.events.reduce((counts, entry) => {
    counts[entry.system] = (counts[entry.system] || 0) + 1;
    return counts;
  }, {});


  if (window.location.pathname === "/politique" || window.location.pathname === "/politique/") return <PolicyPage />;
  if (window.location.pathname === "/confidentialite" || window.location.pathname === "/confidentialite/") return <PrivacyPage />;
  if (window.location.pathname === "/commandes" || window.location.pathname === "/commandes/") return <CommandsPage />;

  if (window.location.pathname === "/") return <LandingPage />;

  if (auth.loading) return <main className="auth-page"><div className="auth-card loading-card"><div className="brand-mark"><ExoraAvatar size={24}/></div><div className="loader"/><h1>Préparation de ton espace</h1><p>Vérification de ta connexion Discord…</p></div></main>;

  if (!auth.authenticated) return <main className="auth-page">
    <div className="auth-glow auth-glow-a"/><div className="auth-glow auth-glow-b"/>
    <a className="auth-brand" href="/" aria-label="Retour à la présentation d’Exora"><div className="brand-mark"><ExoraAvatar size={23}/></div><span>exora<span className="brand-dot">.</span></span></a>
    <section className="auth-card">
      <div className="auth-emblem"><Bot size={38}/><Sparkles className="auth-spark" size={17}/></div>
      <div className="eyebrow">TON ESPACE DE GESTION</div>
      <h1>Gère ton serveur.<br/><em>À ta façon.</em></h1>
      <p className="auth-description">Connecte ton compte Discord pour retrouver tes serveurs et accéder aux outils de gestion d'Exora.</p>
      {auth.error && <div className="auth-error">{auth.error}</div>}
      <button className="discord-login" onClick={login}><DiscordMark/> Continuer avec Discord <ArrowRight size={17}/></button>
      <div className="auth-security"><ShieldCheck size={15}/> Connexion sécurisée via Discord OAuth2</div>
    </section>
    <footer className="auth-footer">© 2027 Exora · Control Center</footer>
  </main>;

  return <main className="auth-page server-page">

    {(apiState.data || activePage === "creator") && <aside className="sidebar dashboard-sidebar">
      <a className="brand dashboard-brand-link" href="/" aria-label="Retour à la présentation d’Exora"><div className="brand-mark"><ExoraAvatar size={22}/></div><div><strong>exora<span>.</span></strong><small>CONTROL CENTER</small></div></a>
      {apiState.data && <div className="server-switch dashboard-server-label">
        {guildIcon(selectedGuild) ? <img className="dashboard-guild-icon" src={guildIcon(selectedGuild)} alt=""/> : <span className="server-avatar violet">{(selectedGuild?.name || "E").slice(0,1).toUpperCase()}</span>}
        <span className="server-copy"><strong>{selectedGuild?.name || "Serveur"}</strong><small>Serveur sélectionné</small></span>
        <Check size={15}/>
      </div>}
      <nav className="side-nav" aria-label="Navigation principale">
        {apiState.data && <>
        <div className="nav-group"><div className="nav-label">GÉNÉRAL</div>
          <button type="button" className={activePage === "overview" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("overview")}><LayoutDashboard size={17}/> Vue d'ensemble</button>
          <button type="button" className={activePage === "members" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("members")}><Users size={17}/> Membres</button>


          <button type="button" className={activePage === "levels" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("levels")}><Sparkles size={17}/> Niveaux & expérience</button>
          <button type="button" className={activePage === "server-config" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("server-config")}><Server size={17}/> Configuration serveur</button>
          <button type="button" className={activePage === "welcome-messages" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("welcome-messages")}><MessageSquare size={17}/> Messages bienvenue</button>
          <button type="button" className={activePage === "tickets" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("tickets")}><ClipboardList size={17}/> Tickets</button>
        </div>
        <div className="nav-group"><div className="nav-label">COMMUNAUTÉ</div>
          <button type="button" className={activePage === "birthdays" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("birthdays")}><Cake size={17}/> Anniversaires</button>
          <button type="button" className={activePage === "events" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("events")}><CalendarDays size={17}/> Événements</button>
          <button type="button" className={activePage === "leaderboard" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("leaderboard")}><Medal size={17}/> Classement</button>
          <button type="button" className={activePage === "custom-commands" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("custom-commands")}><Code size={17}/> Commandes personnalisées</button>
          <button type="button" className={activePage === "word-reactions" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("word-reactions")}><MessageSquareText size={17}/> Réactions de mots</button>
          <button type="button" className={activePage === "social" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("social")}><Send size={17}/> Sociale</button>
        </div>
        <div className="nav-group"><div className="nav-label">MODÉRATION</div>
          <button type="button" className={activePage === "advanced-stats" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("advanced-stats")}><ClipboardList size={17}/> Statistiques & courbes</button>
          <button type="button" className={activePage === "moderation-config" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("moderation-config")}><Settings size={17}/> Configuration</button>
          <button type="button" className={activePage === "moderation-logs" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("moderation-logs")}><ClipboardList size={17}/> Logs des actions</button>
          <button type="button" className={activePage === "moderation-infractions" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("moderation-infractions")}><AlertTriangle size={17}/> Infractions</button>
          <button type="button" className={activePage === "moderation-automatic" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("moderation-automatic")}><Zap size={17}/> Actions automatiques</button>
        </div>
        <div className="nav-group"><div className="nav-label">GESTION</div>
          <button type="button" className={activePage === "modules" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("modules")}><Package size={17}/> Modules</button>
          <button type="button" className={activePage === "giveaways" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("giveaways")}><Gift size={17}/> Giveaways</button>
          <button type="button" className={activePage === "custom-roles" ? "nav-item active" : "nav-item"} onClick={() => { setActivePage("custom-roles"); if (!levelsState.roles.length) refreshManagedRoles(); }}><ShieldCheck size={17}/> Rôles personnalisés</button>
          <button type="button" className={activePage === "captcha" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("captcha")}><ShieldCheck size={17}/> CAPTCHA & Sécurité</button>
          <button type="button" className={activePage === "reaction-roles" ? "nav-item active" : "nav-item"} onClick={() => navigatePage("reaction-roles")}><Tags size={17}/> Rôles par boutons</button>
        </div>
        </>}
        {creatorState.isCreator && <div className="nav-group"><div className="nav-label">CRÉATEUR</div>
          <button type="button" className={activePage === "creator" ? "nav-item active" : "nav-item"} onClick={openCreator}><ShieldCheck size={17}/> Centre de contrôle</button>
        </div>}
      </nav>
      <div className="sidebar-bottom"><div className="profile">
        {avatarUrl(auth.user) ? <img className="profile-avatar" src={avatarUrl(auth.user)} alt=""/> : <span className="profile-avatar">{(auth.user?.username || "D")[0].toUpperCase()}</span>}
        <span className="profile-copy"><strong>{auth.user?.globalName || auth.user?.username}</strong><small>Connecté avec Discord</small></span>
        <button className="icon-btn" type="button" onClick={logout} title="Se déconnecter"><LogOut size={15}/></button>
      </div></div>
    </aside>}
    <header className={apiState.data ? "auth-brand dashboard-brand" : "auth-brand selection-header"}><a className="selection-brand-link" href="/" aria-label="Retour à la présentation d’Exora"><div className="brand-mark"><ExoraAvatar size={23}/></div><span>exora<span className="brand-dot">.</span></span></a><div className="user-chip">{avatarUrl(auth.user) ? <img src={avatarUrl(auth.user)} alt=""/> : <span className="user-fallback">{(auth.user?.username || "D")[0].toUpperCase()}</span>}<span className="selection-user-name">{auth.user?.globalName || auth.user?.username}</span><button onClick={logout} title="Se déconnecter" aria-label="Se déconnecter"><LogOut size={15}/><span>Déconnexion</span></button></div></header>
    <section className={apiState.data ? "server-content dashboard-content" : "server-content"}>
      {!apiState.data && activePage !== "creator" && <>
      <div className="eyebrow">CONNEXION RÉUSSIE</div>
      <h1>Choisis ton <em>serveur.</em></h1>
      <p className="server-intro">Voici les serveurs sur lesquels ton compte possède les permissions Administrateur ou Gérer le serveur.</p>
      <div className="server-count"><Server size={16}/> {auth.guilds.length} serveur{auth.guilds.length > 1 ? "s" : ""} accessible{auth.guilds.length > 1 ? "s" : ""}</div>
      {auth.guilds.length ? <div className="real-guild-grid">{auth.guilds.map(guild => {
        const icon = guildIcon(guild);
        return <button className={selectedGuild?.id === guild.id ? "real-guild selected" : "real-guild"} key={guild.id} onClick={() => openGuild(guild)}>
          {icon ? <img className="guild-icon" src={icon} alt=""/> : <span className="guild-placeholder">{guild.name.slice(0, 1).toUpperCase()}</span>}
          <span className="guild-name">{guild.name}</span>
          <span className="guild-permission">{guild.owner ? "Propriétaire" : "Gestionnaire"}</span>
          <span className="guild-check">{selectedGuild?.id === guild.id ? <Check size={16}/> : <ChevronRight size={16}/>}</span>
        </button>;
      })}</div> : <div className="no-guilds"><Server size={25}/><strong>Aucun serveur disponible</strong><p>Ton compte doit être propriétaire du serveur ou posséder la permission « Gérer le serveur » ou « Administrateur ».</p></div>}
      </>}
      {selectedGuild && !apiState.data && <div className="selected-notice"><Check size={17}/><span><strong>{selectedGuild.name}</strong> sélectionné. Clique sur Continuer pour charger sa configuration depuis le bot Exora.</span></div>}
      {apiState.error && <div className="auth-error" role="alert">Connexion à Exora impossible : {apiState.error}</div>}
      {apiState.data && <div className="selected-notice"><Check size={17}/><span><strong>Serveur connecté à Exora.</strong> {apiState.data.guild?.member_count ?? "?"} membres · {Object.keys(apiState.data.config?.modules || {}).length} modules configurables chargés.</span></div>}
      {apiState.data && activePage === "overview" && <section className="overview-section">
        <div className="section-heading overview-heading">
          <div><h3>Vue d'ensemble</h3><p>Les indicateurs de ton serveur, synchronisés avec Exora.</p></div>
          <span className="updated"><span className="live-dot"/> Données en direct</span>
        </div>
        <div className="overview-stats-grid">
          <article className="overview-stat-card"><span className="overview-stat-icon purple">♙</span><span className="overview-stat-label">Membres</span><strong>{Number(apiState.data.guild?.member_count || apiState.data.stats?.member_count || 0).toLocaleString("fr-FR")}</strong><small>Sur le serveur</small></article>
          <article className="overview-stat-card"><span className="overview-stat-icon blue">▣</span><span className="overview-stat-label">Messages aujourd'hui</span><strong>{Number(apiState.data.stats?.series?.at(-1)?.messages || 0).toLocaleString("fr-FR")}</strong><small>Comptabilisés par Exora</small></article>
          <article className="overview-stat-card"><span className="overview-stat-icon orange">↗</span><span className="overview-stat-label">Arrivées aujourd'hui</span><strong>{Number(apiState.data.stats?.series?.at(-1)?.joins || 0).toLocaleString("fr-FR")}</strong><small>Nouveaux membres</small></article>
          <article className="overview-stat-card"><span className="overview-stat-icon green">盾</span><span className="overview-stat-label">Blocages sécurité aujourd'hui</span><strong>{Number(apiState.data.stats?.series?.at(-1)?.blocks || 0).toLocaleString("fr-FR")}</strong><small>Alertes de sécurité déclenchées</small></article>
        </div>
        <div className="overview-chart-panel">
          <div className="section-heading"><div><h3>Activité sur 7 jours</h3><p>Messages enregistrés chaque jour par Exora.</p></div></div>
          <div className="overview-bars">
            {(apiState.data.stats?.series || []).map((day, index, all) => {
              const max = Math.max(1, ...all.map(item => Number(item.messages || 0)));
              const height = Math.max(4, Math.round(Number(day.messages || 0) / max * 100));
              return <div className="overview-bar-column" key={day.day + "-" + index}>
                <strong>{Number(day.messages || 0).toLocaleString("fr-FR")}</strong>
                <div className="overview-bar-track"><i style={{ height: height + "%" }}/></div>
                <small>{day.day}</small>
              </div>;
            })}
          </div>
          <div className="overview-chart-legend"><span><i/> Messages par jour</span><span>Fuseau UTC</span></div>
        </div>
      </section>}
      {apiState.data && activePage === "advanced-stats" && <section className="advanced-stats-page">
        <div className="section-heading advanced-stats-heading">
          <div><h3>Statistiques avancées</h3><p>Analyse l’activité réelle de ton serveur sur la période choisie.</p></div>
          <div className="advanced-stats-actions">
            {[7, 30, 90].map(days => <button type="button" key={days} className={advancedStatsState.days === days ? "chosen" : ""} onClick={() => loadAdvancedStats(days)} disabled={advancedStatsState.loading}>{days} jours</button>)}
            <button type="button" className="advanced-stats-refresh" onClick={() => loadAdvancedStats()} disabled={advancedStatsState.loading}><RefreshCw size={14} className={advancedStatsState.loading ? "spin" : ""}/> Actualiser</button>
          </div>
        </div>
        {advancedStatsState.error && <div className="auth-error" role="alert">{advancedStatsState.error}</div>}
        {advancedStatsState.data && <>
          <div className="advanced-stats-coverage">
            <span><span className="live-dot"/> {advancedStatsState.data.recorded_days || 0} jour(s) avec des données sur {advancedStatsState.days}</span>
            <span>{advancedStatsState.data.first_recorded_day ? "Suivi commencé le " + new Date(advancedStatsState.data.first_recorded_day + "T12:00:00Z").toLocaleDateString("fr-FR") : "Aucun historique enregistré pour le moment"}</span>
          </div>
          <div className="overview-stats-grid advanced-stats-grid">
            <article className="overview-stat-card"><span className="overview-stat-icon blue">▣</span><span className="overview-stat-label">Messages enregistrés</span><strong>{Number(advancedStatsState.data.totals?.messages || 0).toLocaleString("fr-FR")}</strong><small>Sur les jours effectivement suivis</small></article>
            <article className="overview-stat-card"><span className="overview-stat-icon orange">↗</span><span className="overview-stat-label">Arrivées</span><strong>{Number(advancedStatsState.data.totals?.joins || 0).toLocaleString("fr-FR")}</strong><small>Nouveaux membres détectés</small></article>
            <article className="overview-stat-card"><span className="overview-stat-icon pink">↘</span><span className="overview-stat-label">Départs</span><strong>{Number(advancedStatsState.data.totals?.leaves || 0).toLocaleString("fr-FR")}</strong><small>{advancedStatsState.data.leaves_tracking_since ? "Suivi depuis le " + new Date(advancedStatsState.data.leaves_tracking_since + "T12:00:00Z").toLocaleDateString("fr-FR") : "Historique des départs indisponible"}</small></article>
            <article className="overview-stat-card"><span className="overview-stat-icon green">盾</span><span className="overview-stat-label">Blocages sécurité</span><strong>{Number(advancedStatsState.data.totals?.blocks || 0).toLocaleString("fr-FR")}</strong><small>Événements enregistrés par Exora</small></article>
          </div>
          <div className="overview-chart-panel advanced-stats-chart">
            <div className="section-heading"><div><h3>Messages par jour</h3><p>Les jours sans enregistrement restent identifiés comme données inconnues.</p></div></div>
            <div className="advanced-stats-bars">
              {(advancedStatsState.data.series || []).map((day, index, all) => {
                const known = day.recorded === true;
                const max = Math.max(1, ...all.filter(item => item.recorded).map(item => Number(item.messages || 0)));
                const height = known ? Math.max(3, Math.round(Number(day.messages || 0) / max * 100)) : 0;
                return <div className={"advanced-stats-bar-column" + (known ? "" : " unknown")} key={day.date || day.day + "-" + index} title={known ? (day.date + " : " + Number(day.messages || 0) + " messages") : (day.date + " : aucune donnée enregistrée")}>
                  <strong>{known ? Number(day.messages || 0).toLocaleString("fr-FR") : "—"}</strong>
                  <div className="advanced-stats-bar-track"><i style={{ height: height + "%" }}/></div>
                  <small>{advancedStatsState.days === 7 ? day.day : (index % (advancedStatsState.days === 30 ? 3 : 10) === 0 ? day.day : "")}</small>
                </div>;
              })}
            </div>
            <div className="overview-chart-legend"><span><i/> Messages suivis</span><span>Fuseau UTC · — = aucune donnée</span></div>
          </div>
          <div className="overview-chart-panel advanced-stats-chart">
            <div className="section-heading"><div><h3>Mouvements de membres</h3><p>Arrivées et départs enregistrés quotidiennement.</p></div></div>
            <div className="advanced-stats-movement-list">
              {(advancedStatsState.data.series || []).filter(day => day.recorded).slice(-14).map(day => <div className="advanced-stats-movement-row" key={day.date}>
                <strong>{new Date(day.date + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}</strong>
                <span><i className="join-dot"/> +{Number(day.joins || 0)} arrivées</span>
                <span><i className="leave-dot"/> {day.leaves === null ? "— départs non suivis" : "−" + Number(day.leaves || 0) + " départs"}</span>
                <span><i className="block-dot"/> {Number(day.blocks || 0)} blocages</span>
              </div>)}
              {!advancedStatsState.data.recorded_days && <div className="advanced-stats-no-data">Aucune donnée quotidienne n’a encore été enregistrée pour cette période.</div>}
            </div>
          </div>
        </>}
        {!advancedStatsState.data && advancedStatsState.loading && <div className="advanced-stats-loading">Chargement des statistiques…</div>}
      </section>}
      {apiState.data && activePage === "birthdays" && <section className="community-section">
        <div className="section-heading"><div><h3>Anniversaires</h3><p>Gère les dates d'anniversaire et les annonces automatiques.</p></div><button className="members-refresh community-refresh" type="button" onClick={loadCommunity} disabled={communityState.loading} title="Actualiser les données" aria-label="Actualiser les données"><RefreshCw size={14} className={communityState.loading ? "spin" : ""}/></button></div>
        {communityState.error && <div className="auth-error" role="alert">{communityState.error}</div>}
        {communityState.success && <div className="server-config-success"><Check size={15}/>{communityState.success}</div>}
        {communityState.loading && <div className="advanced-stats-loading">Chargement…</div>}
        <div className="community-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "16px" }}>
          <form className="server-config-card" onSubmit={saveBirthday}><div className="server-config-card-heading"><span className="server-config-icon">🎂</span><div><h4>{birthdayForm.user_id ? "Modifier un anniversaire" : "Ajouter un anniversaire"}</h4><p>Choisis un membre du serveur et sa date d'anniversaire.</p></div></div>
            <label className="welcome-editor-field"><span>Identifiant Discord du membre</span><select required value={birthdayForm.user_id} onChange={e => setBirthdayForm(c => ({ ...c, user_id: e.target.value }))}><option value="">Sélectionner un membre…</option>{(communityState.members || []).map(member => <option key={member.id} value={member.id}>{member.display_name || member.username}</option>)}</select></label>
            <label className="welcome-editor-field"><span>Date d'anniversaire</span><input required type="date" value={birthdayForm.birth_date ? "2000-" + birthdayForm.birth_date : ""} onChange={e => setBirthdayForm(c => ({ ...c, birth_date: e.target.value ? e.target.value.slice(5) : "" }))}/></label>
            <div className="community-form-actions"><button className="server-config-save" type="submit" disabled={communityState.saving}>{communityState.saving ? "Enregistrement…" : birthdayForm.user_id && communityState.birthdays.some(item => item.user_id === birthdayForm.user_id) ? "Enregistrer les modifications" : "Ajouter l'anniversaire"}</button>{birthdayForm.user_id && <button className="community-cancel-edit" type="button" onClick={() => setBirthdayForm({ user_id: "", birth_date: "" })}>Annuler</button>}</div>
          </form>
          <form className="server-config-card" onSubmit={saveBirthdayConfig}><div className="server-config-card-heading"><span className="server-config-icon">📣</span><div><h4>Annonce automatique</h4><p>Personnalise le salon et le message du jour J.</p></div></div>
            <label className="welcome-editor-field"><span>Salon</span><select value={communityState.birthdayConfig.channel_id || ""} onChange={e => setCommunityState(c => ({ ...c, birthdayConfig: { ...c.birthdayConfig, channel_id: e.target.value } }))}><option value="">Salon système / premier salon disponible</option>{communityState.channels.map(ch => <option key={ch.id} value={ch.id}>#{ch.name}</option>)}</select></label>
            <label className="welcome-editor-field"><span>Modèle du message</span><textarea rows="4" maxLength="1800" value={communityState.birthdayConfig.announcement_template || ""} onChange={e => setCommunityState(c => ({ ...c, birthdayConfig: { ...c.birthdayConfig, announcement_template: e.target.value } }))}/></label>
            <small>Variables : {"{user_id}"}, {"{username}"}, {"{guild_name}"}.</small><button className="server-config-save" type="submit" disabled={communityState.saving}>Enregistrer l'annonce</button>
          </form>
          <div className="server-config-card community-wide"><div className="server-config-card-heading"><span className="server-config-icon">🎈</span><div><h4>Anniversaires enregistrés</h4><p>{communityState.birthdays.length} membre(s).</p></div></div>
            <div className="custom-roles-list">{communityState.birthdays.map(item => <div className="custom-role-row" key={item.user_id}>{item.avatar ? <img className="profile-avatar" src={item.avatar} alt=""/> : <span className="custom-role-dot"/>}<span className="custom-role-info"><strong>{item.username}</strong><small>{item.birth_date} · {item.is_member ? "Membre présent" : "Membre absent"}</small></span><div className="community-row-actions"><button type="button" className="community-edit-action" onClick={() => editBirthday(item)} title="Modifier"><Pencil size={14}/> Modifier</button><button type="button" className="danger" onClick={() => deleteBirthday(item.user_id)}><Trash2 size={14}/> Supprimer</button></div></div>)}{!communityState.birthdays.length && <div className="custom-roles-empty">Aucun anniversaire enregistré.</div>}</div>
          </div>
        </div>
      </section>}
      {apiState.data && activePage === "events" && <section className="community-section">
        <div className="section-heading"><div><h3>Événements</h3><p>Crée et gère les événements planifiés de ton serveur Discord.</p></div></div>
        {communityState.error && <div className="auth-error" role="alert">{communityState.error}</div>}
        {communityState.success && <div className="server-config-success"><Check size={15}/>{communityState.success}</div>}
        
        <div className="community-grid">
          <form className="server-config-card" onSubmit={createCommunityEvent}><div className="server-config-card-heading"><span className="server-config-icon">📅</span><div><h4>{eventEditingId ? "Modifier l'événement Discord" : "Créer un événement Discord"}</h4><p>Les modifications seront appliquées directement sur Discord.</p></div></div>
            <label className="welcome-editor-field"><span>Nom</span><input required maxLength="100" value={eventForm.name} onChange={e => setEventForm(c => ({ ...c, name: e.target.value }))}/></label>
            <label className="welcome-editor-field"><span>Description</span><textarea rows="3" maxLength="1000" value={eventForm.description} onChange={e => setEventForm(c => ({ ...c, description: e.target.value }))}/></label>
            <label className="welcome-editor-field"><span>Lieu</span><input required={! (eventEditingId && eventEditingStatus.toLowerCase().includes("active"))} disabled={Boolean(eventEditingId && eventEditingStatus.toLowerCase().includes("active"))} maxLength="100" value={eventForm.location} onChange={e => setEventForm(c => ({ ...c, location: e.target.value }))}/></label>
            {!(eventEditingId && eventEditingStatus.toLowerCase().includes("active")) && <><label className="welcome-editor-field"><span>Début</span><input required type="datetime-local" value={eventForm.start_time} onChange={e => setEventForm(c => ({ ...c, start_time: e.target.value }))}/></label>
            <label className="welcome-editor-field"><span>Fin</span><input required type="datetime-local" value={eventForm.end_time} onChange={e => setEventForm(c => ({ ...c, end_time: e.target.value }))}/></label></>}{eventEditingId && eventEditingStatus.toLowerCase().includes("active") && <p className="community-feature-status">Événement en cours : Discord interdit de modifier ses dates. Seuls le nom et la description seront modifiables.</p>}
            <div className="community-form-actions"><button className="server-config-save" type="submit" disabled={communityState.saving}>{communityState.saving ? "Enregistrement…" : eventEditingId ? "Enregistrer les modifications" : "Créer l'événement"}</button>{eventEditingId && <button className="community-cancel-edit" type="button" onClick={resetEventEditor}>Annuler</button>}</div>
          </form>
          <div className="server-config-card"><div className="server-config-card-heading"><span className="server-config-icon">🗓️</span><div><h4>Événements du serveur</h4><p>Événements planifiés et inscrits.</p></div></div>
            <div className="custom-roles-list">{communityState.events.map(item => <div className="custom-role-row" key={item.id}><span className="custom-role-dot"/><span className="custom-role-info"><strong>{item.name}</strong><small>{item.location} · {item.start_time ? new Date(item.start_time).toLocaleString("fr-FR") : "Date inconnue"} · {item.user_count} intéressé(s)</small><small>{item.status}</small></span><div className="community-row-actions"><a href={item.url} target="_blank" rel="noreferrer">Ouvrir</a><button type="button" className="community-edit-action" onClick={() => editCommunityEvent(item)}><Pencil size={14}/> Modifier</button><button type="button" className="danger" onClick={() => cancelCommunityEvent(item)}>{String(item.status || "").toLowerCase().includes("active") ? "Terminer" : "Annuler"}</button></div></div>)}{!communityState.events.length && <div className="custom-roles-empty">Aucun événement Discord.</div>}</div>
          </div>
        </div>
      </section>}
      {apiState.data && activePage === "leaderboard" && <section className="community-section">
        <div className="section-heading"><div><h3>Classement</h3><p>Consulte les classements des membres selon plusieurs critères.</p></div></div>
        {communityState.error && <div className="auth-error" role="alert">{communityState.error}</div>}
        {communityState.success && <div className="server-config-success"><Check size={15}/>{communityState.success}</div>}
        
        <div className="community-grid">
          <div className="server-config-card community-wide"><div className="server-config-card-heading"><span className="server-config-icon">🏆</span><div><h4>Classement du serveur</h4><p>Choisis le critère de classement des membres présents.</p></div></div>
            <label className="welcome-editor-field"><span>Classer les membres par</span><select value={communityState.leaderboardSort} onChange={e => setCommunityState(c => ({ ...c, leaderboardSort: e.target.value }))}><option value="level">Niveau</option><option value="xp">XP cumulée</option><option value="messages">Messages</option><option value="wins">Victoires</option></select></label>
            <div className="custom-roles-list">{(communityState.leaderboardSort === "level" ? communityState.xpLeaders : communityState.leaderboardSort === "xp" ? communityState.rawXpLeaders : communityState.leaderboardSort === "messages" ? communityState.activityLeaders : communityState.winsLeaders).map((member, index) => <div className="custom-role-row" key={member.id}>{member.avatar ? <img className="profile-avatar" src={member.avatar} alt=""/> : <span className="custom-role-dot"/>}<span className="custom-role-info"><strong>#{index + 1} · {member.display_name || member.username}</strong><small>Niveau {member.level} · {Number(member.xp || 0).toLocaleString("fr-FR")} XP · {Number(member.messages || 0).toLocaleString("fr-FR")} messages · {Number(member.wins || 0)} victoires · Quiz {Number(member.quiz_score || 0)}/{Number(member.quiz_total || 0)}</small></span><strong>{Number(member[communityState.leaderboardSort] || 0).toLocaleString("fr-FR")} {communityState.leaderboardSort === "level" ? "niveau(x)" : communityState.leaderboardSort === "xp" ? "XP" : communityState.leaderboardSort === "messages" ? "messages" : "victoires"}</strong></div>)}{!(communityState.leaderboardSort === "level" ? communityState.xpLeaders : communityState.leaderboardSort === "xp" ? communityState.rawXpLeaders : communityState.leaderboardSort === "messages" ? communityState.activityLeaders : communityState.winsLeaders).length && <div className="custom-roles-empty">Aucune donnée de classement.</div>}</div>
          </div>
        </div>
      </section>}
      {apiState.data && activePage === "custom-commands" && <section className="community-section">
        <div className="section-heading"><div><h3>Commandes personnalisées</h3><p>Crée des commandes propres à ton serveur, avec un préfixe entièrement personnalisable.</p></div><button className="members-refresh" type="button" onClick={loadCustomCommands} disabled={customCommandsState.loading}><RefreshCw size={14}/></button></div>
        {customCommandsState.error && <div className="auth-error" role="alert">{customCommandsState.error}</div>}
        {customCommandsState.success && <div className="server-config-success"><Check size={15}/>{customCommandsState.success}</div>}
        <div className="community-grid">
          <div className="server-config-card">
            <div className="server-config-card-heading"><span className="server-config-icon"><Code size={19}/></span><div><h4>Préfixe du serveur</h4><p>Choisis les caractères qui déclenchent tes commandes. Ce préfixe est indépendant pour chaque serveur.</p></div></div>
            <form className="moderation-form" onSubmit={saveCustomPrefix}>
              <label className="setting-field"><span>Préfixe personnalisé</span><input value={customCommandsState.prefix} maxLength={16} onChange={event => setCustomCommandsState(current => ({ ...current, prefix: event.target.value }))} placeholder="Ex. ?, >>, exo "/></label>
              <p className="community-prefix-example">Exemple : <code>{customCommandsState.prefix}bonjour</code></p>
              <div className="moderation-save-row"><span className="moderation-feedback">Jusqu'à 16 caractères, espaces compris.</span><button className="moderation-save-button" type="submit" disabled={customCommandsState.saving || !customCommandsState.prefix.trim()}>{customCommandsState.saving ? "Enregistrement..." : "Enregistrer le préfixe"} <ArrowRight size={15}/></button></div>
            </form>
          </div>
          <div className="server-config-card">
            <div className="server-config-card-heading"><span className="server-config-icon"><Plus size={19}/></span><div><h4>{customCommandForm.id ? "Modifier une commande" : "Créer une commande"}</h4><p>Le nom ne contient pas le préfixe. Exora le rajoute automatiquement.</p></div></div>
            <form className="moderation-form" onSubmit={submitCustomCommand}>
              <label className="setting-field"><span>Nom de la commande</span><input value={customCommandForm.name} maxLength={32} onChange={event => setCustomCommandForm(current => ({ ...current, name: event.target.value.toLowerCase().replace(/\s/g, "") }))} placeholder="bonjour" required/><small>Exemple d'appel : <code>{customCommandsState.prefix}{customCommandForm.name || "bonjour"}</code></small></label>
              <label className="setting-field"><span>Réponse d'Exora</span><textarea rows={5} maxLength={2000} value={customCommandForm.response} onChange={event => setCustomCommandForm(current => ({ ...current, response: event.target.value }))} placeholder="Salut {mention} ! Bienvenue sur {server}." required/><small>{customCommandForm.response.length}/2000 caractères</small></label>
              <label className="setting-check"><input type="checkbox" checked={customCommandForm.enabled} onChange={event => setCustomCommandForm(current => ({ ...current, enabled: event.target.checked }))}/><span>Activer cette commande immédiatement</span></label>
              <div className="moderation-save-row"><span className="moderation-feedback">{customCommandForm.id ? "Les modifications remplaceront la réponse actuelle." : "La commande sera ajoutée à ce serveur."}</span><button className="moderation-save-button" type="submit" disabled={customCommandsState.saving || !customCommandForm.name.trim() || !customCommandForm.response.trim()}>{customCommandsState.saving ? "Enregistrement..." : customCommandForm.id ? "Enregistrer" : "Créer la commande"} <ArrowRight size={15}/></button></div>
              {customCommandForm.id && <button className="community-cancel-edit" type="button" onClick={() => setCustomCommandForm({ id: "", name: "", response: "", enabled: true })}>Annuler la modification</button>}
            </form>
          </div>
          <div className="server-config-card community-wide">
            <div className="section-heading"><div><h4>Commandes configurées</h4><p>{customCommandsState.commands.length} commande{customCommandsState.commands.length > 1 ? "s" : ""} enregistrée{customCommandsState.commands.length > 1 ? "s" : ""} sur ce serveur.</p></div></div>
            {customCommandsState.loading && !customCommandsState.commands.length ? <div className="custom-roles-empty">Chargement des commandes...</div> : customCommandsState.commands.length ? <div className="custom-roles-list community-custom-command-list">
              {customCommandsState.commands.map(command => <div className="custom-role-row" key={command.id}>
                <span className="custom-role-dot"/><span className="custom-role-info"><strong>{customCommandsState.prefix}{command.name}</strong><small>{command.response}</small></span>
                <span className={command.enabled ? "enabled-label" : "disabled-label"}>{command.enabled ? "Activée" : "Désactivée"}</span>
                <div className="community-row-actions"><button type="button" onClick={() => editCustomCommand(command)} disabled={customCommandsState.saving}>Modifier</button><button type="button" onClick={() => toggleCustomCommand(command)} disabled={customCommandsState.saving}>{command.enabled ? "Désactiver" : "Activer"}</button><button type="button" className="danger" onClick={() => deleteCustomCommand(command)} disabled={customCommandsState.saving}>Supprimer</button></div>
              </div>)}
            </div> : <div className="custom-roles-empty"><Code size={22}/><strong>Aucune commande personnalisée</strong><span>Crée ta première commande avec le préfixe que tu viens de choisir.</span></div>}
          </div>
          <div className="server-config-card community-wide">
            <div className="server-config-card-heading"><span className="server-config-icon"><Sparkles size={19}/></span><div><h4>Variables disponibles</h4><p>Ces variables sont remplacées automatiquement quand la commande est utilisée.</p></div></div>
            <div className="community-feature-preview"><ul><li><code>{"{user}"}</code> : nom affiché du membre</li><li><code>{"{user_name}"}</code> : nom du compte Discord</li><li><code>{"{mention}"}</code> : mention du membre</li><li><code>{"{user_id}"}</code> : identifiant du membre</li><li><code>{"{server}"}</code> : nom du serveur</li><li><code>{"{channel}"}</code> : nom du salon</li><li><code>{"{prefix}"}</code> : préfixe actuel</li><li><code>{"{args}"}</code> : texte ajouté après le nom de commande</li></ul></div>
          </div>
        </div>
      </section>}
      {apiState.data && activePage === "word-reactions" && <section className="community-section word-reactions-page">
        <div className="section-heading"><div><h3>Réactions de mots</h3><p>Déclenche automatiquement une réaction ou une réponse quand un mot ou une expression est détecté.</p></div><button type="button" className="community-refresh" onClick={loadWordReactions} disabled={wordReactionsState.loading}><RefreshCw size={15} className={wordReactionsState.loading ? "spin" : ""}/></button></div>
        {wordReactionsState.error && <div className="auth-error" role="alert">{wordReactionsState.error}</div>}
        {wordReactionsState.success && <div className="server-config-success"><Check size={15}/>{wordReactionsState.success}</div>}
        <div className="community-grid">
          <div className="server-config-card community-wide">
            <div className="server-config-card-heading"><span className="server-config-icon"><Plus size={19}/></span><div><h4>{wordReactionForm.id ? "Modifier une règle" : "Créer une règle"}</h4><p>Ajoute une réaction emoji ou une réponse dans le salon où le mot est détecté.</p></div></div>
            <form className="moderation-form" onSubmit={submitWordReaction}>
              <div className="word-reaction-form-grid">
                <label className="setting-field"><span>Mot ou expression déclencheur</span><input value={wordReactionForm.trigger} maxLength={80} onChange={event => setWordReactionForm(current => ({ ...current, trigger: event.target.value }))} placeholder="Ex. : bonjour, gg, bonne nuit..." required/><small>La détection ne tient pas compte des majuscules.</small></label>
                <label className="setting-field"><span>Mode de détection</span><select value={wordReactionForm.match_mode} onChange={event => setWordReactionForm(current => ({ ...current, match_mode: event.target.value }))}><option value="contains">Dans le message (mot entier)</option><option value="exact">Message exactement égal</option></select></label>
                <label className="setting-field"><span>Action à effectuer</span><select value={wordReactionForm.action} onChange={event => setWordReactionForm(current => ({ ...current, action: event.target.value }))}><option value="reaction">Ajouter une réaction emoji</option><option value="response">Envoyer une réponse</option></select></label>
                {wordReactionForm.action === "reaction" ? <label className="setting-field"><span>Emoji Discord</span><input value={wordReactionForm.emoji} maxLength={100} onChange={event => setWordReactionForm(current => ({ ...current, emoji: event.target.value }))} placeholder="👀 ou colle un emoji personnalisé" required/><small>Emoji Unicode ou emoji personnalisé collé depuis Discord.</small></label> : <label className="setting-field word-reaction-response"><span>Réponse automatique</span><textarea rows={3} maxLength={2000} value={wordReactionForm.response} onChange={event => setWordReactionForm(current => ({ ...current, response: event.target.value }))} placeholder="Salut {mention} ! 👋" required/><small>Variables : {"{user}"}, {"{mention}"}, {"{server}"}, {"{channel}"}. Mets une réponse par ligne : Exora en choisira une au hasard.</small></label>}
              </div>
              <label className="setting-check"><input type="checkbox" checked={wordReactionForm.enabled} onChange={event => setWordReactionForm(current => ({ ...current, enabled: event.target.checked }))}/><span>Activer cette règle immédiatement</span></label>
              <div className="moderation-save-row"><span className="moderation-feedback">{wordReactionForm.id ? "Les modifications remplaceront la règle actuelle." : "La règle sera active sur ce serveur."}</span><button className="moderation-save-button" type="submit" disabled={wordReactionsState.saving || !wordReactionForm.trigger.trim() || (wordReactionForm.action === "reaction" ? !wordReactionForm.emoji.trim() : !wordReactionForm.response.trim())}>{wordReactionsState.saving ? "Enregistrement..." : wordReactionForm.id ? "Enregistrer" : "Créer la règle"} <ArrowRight size={15}/></button></div>
              {wordReactionForm.id && <button className="community-cancel-edit" type="button" onClick={() => setWordReactionForm({ id: "", trigger: "", action: "reaction", emoji: "👀", response: "", match_mode: "contains", enabled: true })}>Annuler la modification</button>}
            </form>
          </div>
          <div className="server-config-card community-wide">
            <div className="section-heading"><div><h4>Règles configurées</h4><p>{wordReactionsState.rules.length} règle{wordReactionsState.rules.length > 1 ? "s" : ""} enregistrée{wordReactionsState.rules.length > 1 ? "s" : ""} sur ce serveur.</p></div></div>
            {wordReactionsState.loading && !wordReactionsState.rules.length ? <div className="custom-roles-empty">Chargement des règles...</div> : wordReactionsState.rules.length ? <div className="custom-roles-list word-reaction-list">
              {wordReactionsState.rules.map(rule => <div className="custom-role-row word-reaction-row" key={rule.id}><span className="custom-role-dot"/><span className="custom-role-info"><strong>{rule.trigger}</strong><small>{rule.action === "reaction" ? "Réaction : " + rule.emoji : "Réponse : " + rule.response} · {rule.match_mode === "exact" ? "Message exact" : "Mot entier dans le message"}</small></span><span className={rule.enabled ? "enabled-label" : "disabled-label"}>{rule.enabled ? "Activée" : "Désactivée"}</span><div className="community-row-actions"><button type="button" onClick={() => editWordReaction(rule)} disabled={wordReactionsState.saving}>Modifier</button><button type="button" onClick={() => toggleWordReaction(rule)} disabled={wordReactionsState.saving}>{rule.enabled ? "Désactiver" : "Activer"}</button><button type="button" className="danger" onClick={() => deleteWordReaction(rule)} disabled={wordReactionsState.saving}>Supprimer</button></div></div>)}
            </div> : <div className="custom-roles-empty"><MessageSquareText size={22}/><strong>Aucune règle configurée</strong><span>Crée ta première réaction de mot ci-dessus.</span></div>}
          </div>
          <div className="community-feature-preview community-wide"><strong>À savoir</strong><ul><li>Les mots sont détectés sans distinction entre majuscules et minuscules.</li><li>Le mode « mot entier » évite de déclencher une règle sur un mot plus long qui contient les mêmes lettres.</li><li>Pour les réponses automatiques, les mentions de membres sont autorisées, mais les mentions globales et de rôles sont bloquées.</li><li>Exora traite jusqu'à cinq règles correspondantes par message pour éviter les réactions en chaîne.</li></ul></div>
        </div>
      </section>}

      {apiState.data && activePage === "social" && <section className="community-section social-page">
        <div className="section-heading">
          <div><h3>Réseaux sociaux</h3><p>Connecte tes comptes personnels et choisis le salon Discord associé à chaque réseau.</p></div>
          <button type="button" className="community-refresh" onClick={loadSocial} disabled={socialState.loading}><RefreshCw size={15} className={socialState.loading ? "spin" : ""}/></button>
        </div>
        {socialState.error && <div className="auth-error" role="alert">{socialState.error}</div>}
        {socialState.success && <div className="server-config-success"><Check size={15}/>{socialState.success}</div>}
        <div className="social-privacy-note"><ShieldCheck size={17}/><span><strong>Comptes personnels et privés</strong> — chaque utilisateur connecte ses propres comptes avec son Discord. Tes jetons restent privés et ne sont jamais visibles par les autres membres.</span></div>
        {!socialState.moduleEnabled && <div className="social-module-warning">Le module <strong>Notifications sociales</strong> est désactivé. Active-le dans l'onglet Modules pour permettre les annonces.</div>}
        <div className="social-provider-grid">
          {[
            { id: "youtube", name: "YouTube", mark: "▶", color: "youtube", detail: "Vidéos de ta chaîne" },
            { id: "twitch", name: "Twitch", mark: "▣", color: "twitch", detail: "Statut de ta chaîne Twitch" },
            { id: "reddit", name: "Reddit", mark: "◉", color: "reddit", detail: "Publications de ton compte Reddit" },
          ].map(provider => {
            const account = socialState.accounts[provider.id] || {};
            const setting = socialState.settings[provider.id] || {};
            const busy = socialState.busyProvider === provider.id;
            return <article className="social-provider-card" key={provider.id}>
              <div className="social-provider-heading">
                <span className={"social-provider-mark " + provider.color}>{provider.mark}</span>
                <div><h4>{provider.name}</h4><p>{provider.detail}</p></div>
                <span className={account.connected ? "social-connected" : "social-disconnected"}>{account.connected ? "Connecté" : "Non connecté"}</span>
              </div>
              {account.connected ? <div className="social-account-line"><span>Compte associé</span><strong>{account.username}</strong></div> : <p className="social-connect-hint">Aucun compte personnel associé à ton profil Discord.</p>}
              <div className="social-provider-actions">
                {account.connected
                  ? <button type="button" className="social-disconnect-button" onClick={() => disconnectSocial(provider.id)} disabled={busy}>{busy ? "Patiente..." : "Déconnecter"}</button>
                  : <button type="button" className="primary-button" onClick={() => connectSocial(provider.id)} disabled={busy}>{busy ? "Préparation..." : "Connecter " + provider.name}</button>}
              </div>
              <div className="social-server-settings">
                <label className="setting-field"><span>Salon de notification sur {selectedGuild?.name || "ce serveur"}</span>
                  <select value={setting.channel_id || ""} onChange={event => updateSocialDraft(provider.id, "channel_id", event.target.value)} disabled={!account.connected}>
                    <option value="">Choisir un salon Discord</option>
                    {socialState.channels.map(channel => <option key={channel.id} value={channel.id}># {channel.name}</option>)}
                  </select>
                </label>
                {(provider.id === "youtube" || provider.id === "twitch") && <>
                  <label className="setting-field"><span>Message de notification</span>
                    <textarea rows="4" value={setting.message_template || ""} disabled={!account.connected} onChange={event => updateSocialDraft(provider.id, "message_template", event.target.value)} placeholder="Personnalise le message envoyé dans Discord..."/>
                  </label>
                  <small className="social-template-help">{provider.id === "youtube" ? "Variables : {video_title}, {channel}, {video_url}" : "Variables : {channel}, {stream_title}, {game}, {stream_url}, {viewer_count}"}</small>
                  <label className="setting-field"><span>Rôle à mentionner (facultatif)</span>
                    <select value={setting.ping_role_id || ""} disabled={!account.connected} onChange={event => updateSocialDraft(provider.id, "ping_role_id", event.target.value)}>
                      <option value="">Aucune mention</option>
                      {socialState.roles.map(role => <option key={role.id} value={role.id}>@{role.name}</option>)}
                    </select>
                  </label>
                </>}
                <label className="setting-check"><input type="checkbox" checked={setting.enabled === true} disabled={!account.connected} onChange={event => updateSocialDraft(provider.id, "enabled", event.target.checked)}/><span>Activer les notifications sur ce serveur</span></label>
                <button type="button" className="social-save-button" onClick={() => saveSocialSetting(provider.id)} disabled={!account.connected || busy || (setting.enabled === true && !setting.channel_id)}>{busy ? "Enregistrement..." : "Enregistrer"}</button>
              </div>
            </article>;
          })}
        </div>
        <div className="community-feature-preview social-explainer"><strong>Comment ça fonctionne ?</strong><ul><li>Tu autorises YouTube, Twitch ou Reddit depuis ton propre compte.</li><li>Exora associe ce compte uniquement à ton identifiant Discord.</li><li>Tu choisis le salon de ton serveur auquel associer chaque réseau.</li><li>Les comptes et jetons d'autres utilisateurs ne sont jamais affichés dans ton espace. Les notifications automatiques seront activées dans l'étape d'intégration des plateformes.</li></ul></div>
      </section>}

      {apiState.data && activePage === "members" && <section className="members-section">
        <div className="section-heading">
          <div><h3>Membres du serveur</h3><p>Consulte les profils, les rôles et les dates d'arrivée des membres Discord.</p></div>
          <span className="updated"><span className="live-dot"/> {membersState.total.toLocaleString("fr-FR")} résultat{membersState.total > 1 ? "s" : ""}</span>
        </div>
        <div className="members-toolbar">
          <form className="members-search" onSubmit={event => { event.preventDefault(); loadMembers({ page: 1, query: membersState.query, roleId: membersState.roleId }); }}>
            <Search size={16}/>
            <input aria-label="Rechercher un membre" placeholder="Rechercher par nom, pseudo ou identifiant..." value={membersState.query} onChange={event => setMembersState(current => ({ ...current, query: event.target.value }))}/>
            <button type="submit" disabled={membersState.loading}>{membersState.loading ? "Recherche..." : "Rechercher"}</button>
          </form>
          <label className="members-role-filter"><span>Filtrer par rôle</span>
            <select value={membersState.roleId} onChange={event => loadMembers({ page: 1, query: membersState.query, roleId: event.target.value })}>
              <option value="">Tous les rôles</option>
              {(apiState.data.roles || []).map(role => <option key={role.id} value={role.id}>{role.name}</option>)}
            </select>
          </label>
          <button className="members-refresh" type="button" onClick={() => loadMembers({ page: membersState.page })} disabled={membersState.loading}><RefreshCw size={14}/></button>
        </div>
        {membersState.error && <div className="auth-error" role="alert">{membersState.error}</div>}
        {!membersState.cacheComplete && <div className="members-cache-note">Le cache Discord contient {membersState.cachedCount.toLocaleString("fr-FR")} membres sur {Number(apiState.data.guild?.member_count || 0).toLocaleString("fr-FR")}. La liste peut être incomplète tant que Discord n'a pas terminé le chargement des membres.</div>}
        <div className="members-table-wrap">
          <table className="members-table">
            <thead><tr><th>Membre</th><th>Identifiant Discord</th><th>Rôles</th><th>Arrivée sur le serveur</th></tr></thead>
            <tbody>
              {membersState.loading && !membersState.members.length ? <tr><td colSpan="4" className="members-empty">Chargement des membres...</td></tr> :
              membersState.members.length ? membersState.members.map(member => <tr key={member.id}>
                <td><div className="member-identity">
                  {member.avatar ? <img src={member.avatar} alt="" loading="lazy"/> : <span className="member-avatar-fallback">{(member.display_name || member.username || "?").slice(0,1).toUpperCase()}</span>}
                  <span><strong>{member.display_name || member.username}</strong><small>@{member.username}{member.bot ? " · BOT" : ""}</small></span>
                </div></td>
                <td><code>{member.id}</code></td>
                <td><div className="member-role-list">{(member.roles || []).length ? member.roles.map(role => <span className="member-role-chip" key={role.id}>{role.name}</span>) : <span className="member-no-role">Aucun rôle</span>}</div></td>
                <td>{member.joined_at ? new Date(member.joined_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) : "Inconnue"}</td>
              </tr>) : <tr><td colSpan="4" className="members-empty"><Users size={22}/><strong>Aucun membre trouvé</strong><span>Essaie une autre recherche ou retire le filtre de rôle.</span></td></tr>}
            </tbody>
          </table>
        </div>
        <div className="members-pagination">
          <span>Page {membersState.page} sur {membersState.pages} · {membersState.total.toLocaleString("fr-FR")} membre{membersState.total > 1 ? "s" : ""}</span>
          <div>
            <button type="button" onClick={() => loadMembers({ page: membersState.page - 1 })} disabled={membersState.loading || membersState.page <= 1}><ChevronLeft size={15}/> Précédent</button>
            <button type="button" onClick={() => loadMembers({ page: membersState.page + 1 })} disabled={membersState.loading || membersState.page >= membersState.pages}>Suivant <ChevronRight size={15}/></button>
          </div>
        </div>
      </section>}
      {apiState.data && activePage === "levels" && <section className="levels-section">
        <div className="section-heading">
          <div><h3>Niveaux & expérience</h3><p>Classement XP, progression des membres et paramètres du système de niveaux.</p></div>
          <span className="updated"><span className="live-dot"/> {levelsState.total.toLocaleString("fr-FR")} profils</span>
        </div>
        {levelsState.error && <div className="auth-error" role="alert">{levelsState.error}</div>}
        {levelsState.summary && <div className="overview-stats-grid levels-stats-grid">
          <article className="overview-stat-card"><span className="overview-stat-icon purple">♙</span><span className="overview-stat-label">Membres suivis</span><strong>{Number(levelsState.summary.tracked_members || 0).toLocaleString("fr-FR")}</strong><small>Avec une activité XP</small></article>
          <article className="overview-stat-card"><span className="overview-stat-icon blue">★</span><span className="overview-stat-label">Niveau maximum</span><strong>{Number(levelsState.summary.highest_level || 1)}</strong><small>Sur le serveur</small></article>
          <article className="overview-stat-card"><span className="overview-stat-icon orange">▣</span><span className="overview-stat-label">Messages comptabilisés</span><strong>{Number(levelsState.summary.total_messages || 0).toLocaleString("fr-FR")}</strong><small>Depuis le lancement du suivi</small></article>
          <article className="overview-stat-card"><span className="overview-stat-icon green">♜</span><span className="overview-stat-label">XP par message</span><strong>{levelsState.config ? `${levelsState.config.xp_min}–${levelsState.config.xp_max}` : "15–25"}</strong><small>Cooldown : {levelsState.config?.cooldown_sec ?? 60} secondes</small></article>
        </div>}
        {levelsState.config && <div className="levels-settings-grid">
          <div className="moderation-panel levels-setting-panel">
            <div className="moderation-panel-heading"><span className="moderation-panel-icon">✨</span><div><h4>Gain d'expérience</h4><p>Active ou désactive l'attribution d'XP par message.</p></div></div>
            <div className="levels-toggle-row"><span><strong>{levelsState.config.xp_enabled ? "Système activé" : "Système désactivé"}</strong><small>Les messages restent comptabilisés par le module.</small></span><button className={levelsState.config.xp_enabled ? "toggle on" : "toggle"} type="button" role="switch" aria-checked={!!levelsState.config.xp_enabled} disabled={levelsState.saving} onClick={() => saveLevelConfig({ xp_enabled: !levelsState.config.xp_enabled })}><span/></button></div>
            <div className="setting-fields-row levels-xp-fields">
              <label className="setting-field"><span>XP minimum / message</span><input type="number" min="0" max="10000" value={levelsState.config.xp_min} disabled={levelsState.saving} onChange={event => setLevelsState(current => ({ ...current, config: { ...current.config, xp_min: Number(event.target.value) } }))}/></label>
              <label className="setting-field"><span>XP maximum / message</span><input type="number" min="0" max="10000" value={levelsState.config.xp_max} disabled={levelsState.saving} onChange={event => setLevelsState(current => ({ ...current, config: { ...current.config, xp_max: Number(event.target.value) } }))}/></label>
            </div>
            <label className="setting-field"><span>Délai entre deux gains (secondes)</span><input type="number" min="1" max="3600" value={levelsState.config.cooldown_sec} disabled={levelsState.saving} onChange={event => setLevelsState(current => ({ ...current, config: { ...current.config, cooldown_sec: Number(event.target.value) } }))}/></label>
            <button className="moderation-save-button levels-inline-save" type="button" disabled={levelsState.saving} onClick={() => saveLevelConfig({ xp_min: levelsState.config.xp_min, xp_max: levelsState.config.xp_max, cooldown_sec: levelsState.config.cooldown_sec })}>{levelsState.saving ? "Enregistrement..." : "Enregistrer les gains XP"} <ArrowRight size={15}/></button>
          </div>
          <div className="moderation-panel levels-setting-panel">
            <div className="moderation-panel-heading"><span className="moderation-panel-icon">📣</span><div><h4>Annonce des montées de niveau</h4><p>Choisis le salon où Exora annonce les niveaux gagnés.</p></div></div>
            <label className="setting-field"><span>Salon d'annonce</span><select value={levelsState.config.level_channel || ""} disabled={levelsState.saving} onChange={event => saveLevelConfig({ level_channel: event.target.value || null })}><option value="">Salon où le membre a écrit</option>{levelsState.channels.map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}</select></label>
          </div>
        </div>}
        <div className="levels-rewards-panel">
          <div className="section-heading"><div><h4>Rôles de récompense</h4><p>Gère les paliers et le rôle attribué automatiquement à chaque niveau.</p></div></div>
          {levelsState.config && <>
            <div className="levels-reward-editor">
              {(levelsState.config.rewards || []).map((reward, index) => <div className="levels-reward-edit-row" key={index}>
                <label className="setting-field"><span>Palier niveau</span><input type="number" min="1" max="5000" value={reward.level} disabled={levelsState.saving} onChange={event => setLevelsState(current => ({ ...current, config: { ...current.config, rewards: current.config.rewards.map((item, i) => i === index ? { ...item, level: Number(event.target.value) } : item) } }))}/></label>
                <label className="setting-field"><span>Rôle attribué</span><select value={reward.role_id || ""} disabled={levelsState.saving} onChange={event => setLevelsState(current => ({ ...current, config: { ...current.config, rewards: current.config.rewards.map((item, i) => i === index ? { ...item, role_id: event.target.value || null } : item) } }))}><option value="">Aucun rôle</option>{levelsState.roles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}</select></label>
                <button className="levels-delete-reward" type="button" title="Supprimer ce palier" disabled={levelsState.saving} onClick={() => setLevelsState(current => ({ ...current, config: { ...current.config, rewards: current.config.rewards.filter((_, i) => i !== index) } }))}><Trash2 size={16}/></button>
              </div>)}
              <div className="levels-reward-actions">
                <button className="refresh-button" type="button" disabled={levelsState.saving || (levelsState.config.rewards || []).length >= 50} onClick={() => setLevelsState(current => ({ ...current, config: { ...current.config, rewards: [...(current.config.rewards || []), { level: Math.max(1, ...current.config.rewards.map(x => Number(x.level) || 0)) + 5, role_id: null, role_name: "" }] } }))}><Plus size={15}/> Ajouter un palier</button>
                <button className="moderation-save-button" type="button" disabled={levelsState.saving} onClick={() => saveLevelConfig({ rewards: levelsState.config.rewards })}>{levelsState.saving ? "Enregistrement..." : "Enregistrer les paliers"} <ArrowRight size={15}/></button>
              </div>
            </div>
            <div className="levels-create-role">
              <div><strong>Créer un rôle Discord</strong><small>Le rôle sera créé sur le serveur et pourra être sélectionné dans un palier.</small></div>
              <div className="levels-create-role-fields">
                <input aria-label="Nom du nouveau rôle" placeholder="Nom du rôle" maxLength="100" value={newRewardRoleName} onChange={event => setNewRewardRoleName(event.target.value)}/>
                <input aria-label="Couleur du nouveau rôle" type="color" value={newRewardRoleColor} onChange={event => setNewRewardRoleColor(event.target.value)}/>
                <button className="moderation-save-button" type="button" disabled={creatingRewardRole || !newRewardRoleName.trim()} onClick={async () => {
                  if (!selectedGuild || creatingRewardRole) return;
                  setCreatingRewardRole(true);
                  try {
                    const response = await fetch("/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/levels/roles", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: newRewardRoleName.trim(), color: newRewardRoleColor }), cache: "no-store" });
                    const data = await response.json().catch(() => ({}));
                    if (!response.ok || !data.ok) throw new Error(data.error || "Création du rôle impossible.");
                    setNewRewardRoleName("");
                    await loadLevels({ page: levelsState.page });
                    setLevelsState(current => ({ ...current, error: "" }));
                  } catch (error) {
                    setLevelsState(current => ({ ...current, error: error.message || "Impossible de créer le rôle." }));
                  } finally { setCreatingRewardRole(false); }
                }}>{creatingRewardRole ? "Création..." : "Créer le rôle"} <Plus size={15}/></button>
              </div>
              <small className="levels-role-permission-note">Nécessite la permission « Gérer les rôles » pour ton compte et pour Exora. Le rôle créé sera placé sous le rôle le plus élevé du bot.</small>
            </div>
          </>}
        </div>
        <div className="levels-leaderboard-panel">
          <div className="section-heading"><div><h4>Classement des membres</h4><p>Progression calculée avec la formule actuelle d'Exora : 100 × niveau<sup>1,5</sup> XP pour le niveau suivant.</p></div></div>
          <div className="members-toolbar levels-toolbar">
            <form className="members-search" onSubmit={event => { event.preventDefault(); loadLevels({ page: 1, query: levelsState.query, sort: levelsState.sort }); }}>
              <Search size={16}/><input aria-label="Rechercher un membre dans les niveaux" placeholder="Rechercher un membre..." value={levelsState.query} onChange={event => setLevelsState(current => ({ ...current, query: event.target.value }))}/><button type="submit" disabled={levelsState.loading}>{levelsState.loading ? "Recherche..." : "Rechercher"}</button>
            </form>
            <label className="members-role-filter"><span>Trier par</span><select value={levelsState.sort} onChange={event => loadLevels({ page: 1, query: levelsState.query, sort: event.target.value })}><option value="level">Niveau</option><option value="xp">XP actuelle</option><option value="messages">Messages</option><option value="wins">Victoires</option></select></label>
            <button className="members-refresh" type="button" onClick={() => loadLevels({ page: levelsState.page })} disabled={levelsState.loading}><RefreshCw size={14}/></button>
          </div>
          {!levelsState.cacheComplete && <div className="members-cache-note">Le cache Discord contient {levelsState.cachedCount.toLocaleString("fr-FR")} membres. Certains profils peuvent manquer si le chargement du serveur n'est pas terminé.</div>}
          <div className="members-table-wrap">
            <table className="members-table levels-table"><thead><tr><th>Rang / membre</th><th>Niveau</th><th>Progression XP</th><th>Messages</th><th>Victoires</th><th>Quiz</th></tr></thead>
              <tbody>{levelsState.loading && !levelsState.members.length ? <tr><td colSpan="6" className="members-empty">Chargement du classement...</td></tr> : levelsState.members.length ? levelsState.members.map((member, index) => <tr key={member.id}>
                <td><div className="member-identity">{member.avatar ? <img src={member.avatar} alt="" loading="lazy"/> : <span className="member-avatar-fallback">{(member.display_name || "?").slice(0,1).toUpperCase()}</span>}<span><strong>{(levelsState.page - 1) * 50 + index + 1}. {member.display_name || member.username}</strong><small>@{member.username}{member.bot ? " · BOT" : ""}</small></span></div></td>
                <td><span className="level-number">Niv. {member.level}</span></td>
                <td><div className="level-progress"><div className="level-progress-meta"><strong>{Number(member.xp || 0).toLocaleString("fr-FR")} / {Number(member.next_xp || 0).toLocaleString("fr-FR")} XP</strong><span>{Number(member.progress || 0).toLocaleString("fr-FR")}%</span></div><div className="level-progress-track"><i style={{ width: Number(member.progress || 0) + "%" }}/></div></div></td>
                <td>{Number(member.messages || 0).toLocaleString("fr-FR")}</td><td>{Number(member.wins || 0).toLocaleString("fr-FR")}</td><td>{Number(member.quiz_score || 0)} / {Number(member.quiz_total || 0)}</td>
              </tr>) : <tr><td colSpan="6" className="members-empty"><Users size={22}/><strong>Aucun profil trouvé</strong><span>Essaie une autre recherche.</span></td></tr>}</tbody>
            </table>
          </div>
          <div className="members-pagination"><span>Page {levelsState.page} sur {levelsState.pages} · {levelsState.total.toLocaleString("fr-FR")} profils</span><div><button type="button" onClick={() => loadLevels({ page: levelsState.page - 1 })} disabled={levelsState.loading || levelsState.page <= 1}><ChevronLeft size={15}/> Précédent</button><button type="button" onClick={() => loadLevels({ page: levelsState.page + 1 })} disabled={levelsState.loading || levelsState.page >= levelsState.pages}>Suivant <ChevronRight size={15}/></button></div></div>
        </div>
      </section>}

      {apiState.data && activePage === "custom-roles" && <section className="custom-roles-section">
        <div className="section-heading">
          <div><h3>Rôles personnalisés</h3><p>Consulte les rôles attribuables du serveur et crée-en de nouveaux directement depuis Exora.</p></div>
          <div className="giveaways-heading-actions">
            <span className="updated"><span className="live-dot"/> {levelsState.roles.length} rôles</span>
            <button className="custom-role-refresh" type="button" onClick={refreshManagedRoles} disabled={roleManagerState.loading}><RefreshCw size={14} className={roleManagerState.loading ? "spin" : ""}/> Actualiser</button>
          </div>
        </div>
        {roleManagerState.error && <div className="auth-error" role="alert">{roleManagerState.error}</div>}
        {roleManagerState.success && <div className="server-config-success"><Check size={15}/>{roleManagerState.success}</div>}
        <div className="custom-roles-layout">
          <form className="custom-role-create-card" onSubmit={createCustomRole}>
            <div className="server-config-card-heading"><span className="server-config-icon">✚</span><div><h4>Créer un rôle</h4><p>Le nouveau rôle sera ajouté à ton serveur Discord.</p></div></div>
            <label className="welcome-editor-field"><span>Nom du rôle</span><input type="text" maxLength="100" placeholder="Ex. VIP, Créateur, Partenaire..." value={roleManagerName} onChange={event => setRoleManagerName(event.target.value)} disabled={roleManagerState.saving}/></label>
            <label className="custom-role-color-field"><span>Couleur du rôle</span><span className="custom-role-color-control"><input type="color" value={roleManagerColor} onChange={event => setRoleManagerColor(event.target.value)} disabled={roleManagerState.saving}/><code>{roleManagerColor.toUpperCase()}</code></span></label>
            <div className="custom-role-preview"><span style={{ backgroundColor: roleManagerColor }}/><strong style={{ color: roleManagerColor }}>{roleManagerName.trim() || "Aperçu du rôle"}</strong><small>Exora • Aperçu</small></div>
            <button type="submit" className="server-config-save" disabled={roleManagerState.saving || !roleManagerName.trim()}>{roleManagerState.saving ? <><RefreshCw size={14} className="spin"/> Création...</> : <><Plus size={15}/> Créer le rôle</>}</button>
            <p className="custom-role-permission-note">Ton compte et Exora doivent avoir la permission « Gérer les rôles ». Le rôle sera placé sous le rôle le plus élevé du bot.</p>
          </form>
          <div className="custom-roles-list-card">
            <div className="custom-roles-list-heading"><div><h4>Rôles du serveur</h4><p>Les rôles gérés par une intégration et @everyone sont masqués.</p></div><span>{levelsState.roles.length}</span></div>
            {roleManagerState.loading && !levelsState.roles.length ? <div className="custom-roles-empty">Chargement des rôles Discord...</div> :
              levelsState.roles.length ? <div className="custom-roles-list">{[...levelsState.roles].sort((a, b) => Number(b.position || 0) - Number(a.position || 0)).map(role => <div className="custom-role-row" key={role.id}>
                <span className="custom-role-dot" style={{ backgroundColor: role.color || "#8B75F5" }}/><span className="custom-role-info"><strong style={{ color: role.color || "#e9eafa" }}>{role.name}</strong><small>Position {role.position} · ID {role.id}</small></span><div className="custom-role-actions"><button type="button" onClick={() => openRoleEditor(role)} title={"Modifier " + role.name}>Modifier</button><button type="button" className="danger" onClick={() => deleteCustomRole(role)} disabled={roleManagerState.loading} title={"Supprimer " + role.name}><Trash2 size={13}/> Supprimer</button></div>
              </div>)}</div> :
              <div className="custom-roles-empty">Aucun rôle attribuable trouvé sur ce serveur.</div>}
          </div>
        </div>
        {roleEditor.role && <div className="custom-role-modal" role="dialog" aria-modal="true" aria-label="Modifier un rôle">
          <form className="custom-role-modal-card" onSubmit={saveCustomRole}>
            <div className="custom-role-modal-heading"><div><strong>Modifier le rôle</strong><small>{roleEditor.role.name}</small></div><button type="button" onClick={() => setRoleEditor({ role: null, name: "", color: "#8B75F5", saving: false })} disabled={roleEditor.saving}>×</button></div>
            <label className="welcome-editor-field"><span>Nom du rôle</span><input type="text" maxLength="100" value={roleEditor.name} onChange={event => setRoleEditor(current => ({ ...current, name: event.target.value }))} disabled={roleEditor.saving}/></label>
            <label className="custom-role-color-field"><span>Couleur du rôle</span><span className="custom-role-color-control"><input type="color" value={roleEditor.color} onChange={event => setRoleEditor(current => ({ ...current, color: event.target.value }))} disabled={roleEditor.saving}/><code>{roleEditor.color.toUpperCase()}</code></span></label>
            <div className="custom-role-preview"><span style={{ backgroundColor: roleEditor.color }}/><strong style={{ color: roleEditor.color }}>{roleEditor.name.trim() || "Aperçu du rôle"}</strong><small>Aperçu Discord</small></div>
            {roleManagerState.error && <div className="auth-error" role="alert">{roleManagerState.error}</div>}
            <div className="custom-role-modal-actions"><button type="button" className="secondary-button" onClick={() => setRoleEditor({ role: null, name: "", color: "#8B75F5", saving: false })} disabled={roleEditor.saving}>Annuler</button><button type="submit" className="primary-button" disabled={roleEditor.saving || !roleEditor.name.trim()}>{roleEditor.saving ? "Enregistrement..." : "Enregistrer"}</button></div>
          </form>
        </div>}
      </section>}

      {apiState.data && activePage === "server-config" && <section className="server-config-section">
        <div className="section-heading">
          <div><h3>Configuration du serveur</h3><p>Configure les salons essentiels et les automatismes généraux d'Exora.</p></div>
          <span className="updated"><span className="live-dot"/> Paramètres du serveur</span>
        </div>
        <form className="server-config-form" onSubmit={saveServerConfig}>
          <div className="server-config-grid">
            <article className="server-config-card">
              <div className="server-config-card-heading"><span className="server-config-icon">👋</span><div><h4>Accueil & communauté</h4><p>Choisis où Exora accueille les nouveaux membres.</p></div></div>
              <label className="server-config-field"><span>Salon de bienvenue</span>
                <select name="welcome_channel" defaultValue={serverConfigState.config.welcome_channel ? String(serverConfigState.config.welcome_channel) : ""}>
                  <option value="">Aucun salon</option>
                  {(apiState.data.channels || []).filter(channel => ["text", "news"].includes(channel.type)).map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}
                </select>
              </label>
              <label className="server-config-field"><span>Rôle automatique à l'arrivée</span>
                <select name="auto_role" defaultValue={serverConfigState.config.auto_role ? String(serverConfigState.config.auto_role) : ""}>
                  <option value="">Aucun rôle</option>
                  {(apiState.data.roles || []).filter(role => !role.managed).map(role => <option key={role.id} value={role.id}>{role.name}</option>)}
                </select>
              </label>
            </article>
            <article className="server-config-card">
              <div className="server-config-card-heading"><span className="server-config-icon">🧭</span><div><h4>Salons importants</h4><p>Centralise les destinations utilisées par les fonctionnalités du serveur.</p></div></div>
              {[
                ["log_channel", "Salon des logs généraux"],
                ["mod_channel", "Salon des logs de modération"],
                ["level_channel", "Salon des annonces de niveau"],
                ["ticket_channel", "Salon des tickets"],
              ].map(([key, label]) => <label className="server-config-field" key={key}><span>{label}</span>
                <select name={key} defaultValue={serverConfigState.config[key] ? String(serverConfigState.config[key]) : ""}>
                  <option value="">Aucun salon</option>
                  {(apiState.data.channels || []).filter(channel => ["text", "news"].includes(channel.type)).map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}
                </select>
              </label>)}
            </article>
            <article className="server-config-card">
              <div className="server-config-card-heading"><span className="server-config-icon">🛡️</span><div><h4>Options générales</h4><p>Active ou désactive les protections et fonctions globales déjà prises en charge par le bot.</p></div></div>
              <label className="server-config-toggle"><span><strong>Filtre de contenu sensible</strong><small>Active le filtre NSFW configuré dans le bot.</small></span><input type="checkbox" name="nsfw_filter" defaultChecked={serverConfigState.config.nsfw_filter !== false}/></label>
              <label className="server-config-toggle"><span><strong>Protection contre les bots</strong><small>Applique le réglage anti-bot existant du serveur.</small></span><input type="checkbox" name="anti_bot" defaultChecked={serverConfigState.config.anti_bot !== false}/></label>
              <label className="server-config-toggle"><span><strong>Système d'expérience</strong><small>Autorise le fonctionnement du système XP global.</small></span><input type="checkbox" name="xp_enabled" defaultChecked={serverConfigState.config.xp_enabled !== false}/></label>
            </article>
          </div>
          {serverConfigState.error && <div className="auth-error" role="alert">{serverConfigState.error}</div>}
          {serverConfigState.success && <div className="server-config-success"><Check size={15}/>{serverConfigState.success}</div>}
          <div className="server-config-actions"><span>Les réglages sont enregistrés pour ce serveur uniquement.</span><button type="submit" className="members-refresh server-config-save" disabled={serverConfigState.saving}>{serverConfigState.saving ? <><RefreshCw size={14} className="spin"/> Enregistrement...</> : <><Check size={14}/> Enregistrer les modifications</>}</button></div>
        </form>
      </section>}

      {apiState.data && activePage === "welcome-messages" && <section className="welcome-editor-section">
        <div className="section-heading"><div><h3>Messages de bienvenue & départ</h3><p>Personnalise les messages envoyés automatiquement par Exora sur ce serveur.</p></div><span className="updated"><span className="live-dot"/> Personnalisation des embeds</span></div>
        <div className="welcome-editor-tabs">
          <button type="button" className={welcomeTab === "welcome" ? "active" : ""} onClick={() => setWelcomeTab("welcome")}>👋 Message de bienvenue</button>
          <button type="button" className={welcomeTab === "departure" ? "active" : ""} onClick={() => setWelcomeTab("departure")}>🚪 Message de départ</button>
        </div>
        <div className="welcome-editor-layout">
          <form className="welcome-editor-form" onSubmit={saveWelcomeMessages}>
            {welcomeTab === "welcome" ? <>
              <label className="welcome-enabled-toggle"><span><strong>Message de bienvenue activé</strong><small>Exora envoie ce message lorsqu'un membre rejoint le serveur.</small></span><input type="checkbox" checked={welcomeEditorState.welcome_enabled} onChange={e => updateWelcomeField("welcome_enabled", e.target.checked)}/></label>
              <label className="welcome-editor-field"><span>Titre de l'embed</span><input maxLength="256" value={welcomeEditorState.welcome_title} onChange={e => updateWelcomeField("welcome_title", e.target.value)}/></label>
              <label className="welcome-editor-field"><span>Message</span><textarea rows="7" maxLength="4096" value={welcomeEditorState.welcome_description} onChange={e => updateWelcomeField("welcome_description", e.target.value)}/><small>Variables : <code>{'{member}'}</code>, <code>{'{server}'}</code>, <code>{'{member_count}'}</code>, <code>{'{member_id}'}</code>. Markdown Discord accepté.</small></label>
              <label className="welcome-editor-field"><span>Signature</span><input maxLength="2048" value={welcomeEditorState.welcome_footer} onChange={e => updateWelcomeField("welcome_footer", e.target.value)}/></label>
              <label className="welcome-editor-field"><span>URL de la bannière (facultatif)</span><input type="url" maxLength="500" placeholder="https://..." value={welcomeEditorState.welcome_image_url} onChange={e => updateWelcomeField("welcome_image_url", e.target.value)}/></label>
            </> : <>
              <label className="welcome-enabled-toggle"><span><strong>Message de départ activé</strong><small>Le message est envoyé dans le salon des logs généraux configuré.</small></span><input type="checkbox" checked={welcomeEditorState.departure_enabled} onChange={e => updateWelcomeField("departure_enabled", e.target.checked)}/></label>
              <label className="welcome-editor-field"><span>Titre de l'embed</span><input maxLength="256" value={welcomeEditorState.departure_title} onChange={e => updateWelcomeField("departure_title", e.target.value)}/></label>
              <label className="welcome-editor-field"><span>Message</span><textarea rows="7" maxLength="4096" value={welcomeEditorState.departure_description} onChange={e => updateWelcomeField("departure_description", e.target.value)}/><small>Variables : <code>{'{member}'}</code>, <code>{'{server}'}</code>, <code>{'{member_count}'}</code>, <code>{'{member_id}'}</code>.</small></label>
            </>}
            {welcomeEditorState.error && <div className="auth-error" role="alert">{welcomeEditorState.error}</div>}
            {welcomeEditorState.success && <div className="server-config-success"><Check size={15}/>{welcomeEditorState.success}</div>}
            <button type="submit" className="server-config-save" disabled={welcomeEditorState.saving}>{welcomeEditorState.saving ? <><RefreshCw size={14} className="spin"/> Enregistrement...</> : <><Check size={14}/> Enregistrer ce message</>}</button>
          </form>
          <aside className="welcome-preview-wrap">
            <div className="welcome-preview-heading"><strong>Aperçu du message</strong><span>Simulation Discord</span></div>
            <div className="welcome-discord-preview">
              <div className="welcome-preview-avatar">E</div><div className="welcome-preview-content">
                <div className="welcome-preview-author">Exora <span>BOT</span> <small>Maintenant</small></div>
                <div className="welcome-preview-embed">
                  <strong>{welcomeTab === "welcome" ? (welcomeEditorState.welcome_title || "Titre de bienvenue") : (welcomeEditorState.departure_title || "Titre de départ")}</strong>
                  <p>{(welcomeTab === "welcome" ? welcomeEditorState.welcome_description : welcomeEditorState.departure_description).replaceAll("{member}", "@Nouveau membre").replaceAll("{member_name}", "Nouveau membre").replaceAll("{server}", selectedGuild?.name || "Ton serveur").replaceAll("{member_count}", "42").replaceAll("{member_id}", "123456789012345678")}</p>
                  {welcomeTab === "welcome" && welcomeEditorState.welcome_image_url && <img className="welcome-preview-banner" src={welcomeEditorState.welcome_image_url} alt="Aperçu de la bannière" onError={e => { e.currentTarget.style.display = "none"; }}/>}
                  {welcomeTab === "welcome" && <small className="welcome-preview-footer">{welcomeEditorState.welcome_footer.replaceAll("{server}", selectedGuild?.name || "Ton serveur")}</small>}
                </div>
              </div>
            </div>
            <p className="welcome-preview-note">L'aperçu est indicatif : Discord applique ses propres dimensions et styles aux embeds.</p>
          </aside>
        </div>
      </section>}
      {apiState.data && activePage === "tickets" && <section className="tickets-config-section">
        <div className="section-heading">
          <div><h3>Configuration des tickets</h3><p>Configure le panneau de support, l’équipe qui reçoit les demandes et les journaux de fermeture.</p></div>
          <span className="updated"><span className="live-dot"/> Système de tickets Exora</span>
        </div>
        <form className="tickets-config-form" onSubmit={saveTicketsConfig}>
          <div className="tickets-config-grid">
            <article className="server-config-card">
              <div className="server-config-card-heading"><span className="server-config-icon">🎫</span><div><h4>Organisation des tickets</h4><p>Choisis les salons et le rôle qui auront accès aux demandes.</p></div></div>
              <label className="server-config-field"><span>Salon du panneau</span>
                <select name="panel_channel" value={ticketsState.panel_channel} onChange={e => setTicketsState(v => ({ ...v, panel_channel: e.target.value }))}>
                  <option value="">Sélectionner un salon</option>
                  {(apiState.data.channels || []).filter(channel => ["text", "news"].includes(channel.type)).map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}
                </select>
              </label>
              <label className="server-config-field"><span>Rôle du support</span>
                <select name="support_role" value={ticketsState.support_role} onChange={e => setTicketsState(v => ({ ...v, support_role: e.target.value }))}>
                  <option value="">Aucun rôle dédié</option>
                  {(apiState.data.roles || []).filter(role => !role.managed).map(role => <option key={role.id} value={role.id}>{role.name}</option>)}
                </select>
              </label>
              <label className="server-config-field"><span>Salon des logs tickets</span>
                <select name="log_channel" value={ticketsState.log_channel} onChange={e => setTicketsState(v => ({ ...v, log_channel: e.target.value }))}>
                  <option value="">Aucun salon de logs</option>
                  {(apiState.data.channels || []).filter(channel => ["text", "news"].includes(channel.type)).map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}
                </select>
              </label>
              <div className="tickets-counter"><span>Tickets créés depuis l’installation</span><strong>{Number(ticketsState.counter || 0).toLocaleString("fr-FR")}</strong><small>Le compteur est conservé automatiquement lors des modifications.</small></div>
            </article>
            <article className="server-config-card">
              <div className="server-config-card-heading"><span className="server-config-icon">🖌️</span><div><h4>Apparence du panneau</h4><p>Personnalise le message affiché avant l’ouverture d’un ticket.</p></div></div>
              <label className="welcome-editor-field"><span>Titre</span><input maxLength="256" value={ticketsState.title} onChange={e => setTicketsState(v => ({ ...v, title: e.target.value }))}/></label>
              <label className="welcome-editor-field"><span>Description</span><textarea rows="5" maxLength="4000" value={ticketsState.description} onChange={e => setTicketsState(v => ({ ...v, description: e.target.value }))}/></label>
              <label className="tickets-color-field"><span>Couleur de l’embed</span><input type="color" value={ticketsState.color} onChange={e => setTicketsState(v => ({ ...v, color: e.target.value }))}/><code>{ticketsState.color}</code></label>
              <label className="welcome-editor-field"><span>Signature</span><input maxLength="2048" value={ticketsState.footer} onChange={e => setTicketsState(v => ({ ...v, footer: e.target.value }))}/></label>
            </article>
          </div>
          {ticketsState.error && <div className="auth-error" role="alert">{ticketsState.error}</div>}
          {ticketsState.success && <div className="server-config-success"><Check size={15}/>{ticketsState.success}</div>}
          <div className="server-config-actions">
            <span>Les paramètres et le compteur sont propres à ce serveur.</span>
            <button type="submit" className="server-config-save" disabled={ticketsState.saving}>{ticketsState.saving ? <><RefreshCw size={14} className="spin"/> Enregistrement...</> : <><Check size={14}/> Enregistrer les tickets</>}</button>
          </div>
        </form>
        <div className="tickets-deploy-panel">
          <div><strong>Publier le panneau sur Discord</strong><small>Envoie le panneau configuré dans le salon sélectionné. Les membres pourront ensuite ouvrir leur ticket avec le bouton.</small></div>
          <button type="button" className="server-config-save" disabled={ticketsState.deploying || !ticketsState.panel_channel} onClick={deployTicketPanel}>{ticketsState.deploying ? <><RefreshCw size={14} className="spin"/> Publication...</> : <>Publier / actualiser le panneau <ArrowRight size={15}/></>}</button>
        </div>
        <aside className="tickets-preview-wrap">
          <div className="welcome-preview-heading"><strong>Aperçu du panneau</strong><span>Simulation Discord</span></div>
          <div className="welcome-discord-preview">
            <div className="welcome-preview-avatar">E</div><div className="welcome-preview-content">
              <div className="welcome-preview-author">Exora <span>BOT</span> <small>Maintenant</small></div>
              <div className="welcome-preview-embed" style={{ borderLeftColor: ticketsState.color }}>
                <strong>{ticketsState.title || "Titre du panneau"}</strong>
                <p>{ticketsState.description || "Description du panneau de support."}</p>
                {ticketsState.footer && <small className="welcome-preview-footer">{ticketsState.footer}</small>}
              </div>
              <div className="tickets-preview-button">📩 Ouvrir un ticket</div>
            </div>
          </div>
          <p className="welcome-preview-note">Le bouton d’ouverture lance le formulaire actuel. Les tickets privés, le rôle support, la fermeture et les transcriptions conservent leur fonctionnement.</p>
        </aside>
        <section className="tickets-transcripts-panel">
          <div className="tickets-transcripts-heading">
            <div><h4>📚 Archives des transcriptions</h4><p>{transcriptsState.transcripts.length.toLocaleString("fr-FR")} transcription{transcriptsState.transcripts.length > 1 ? "s" : ""} enregistrée{transcriptsState.transcripts.length > 1 ? "s" : ""} pour ce serveur.</p></div>
            <button type="button" className="members-refresh" onClick={loadTicketTranscripts} disabled={transcriptsState.loading}><RefreshCw size={14} className={transcriptsState.loading ? "spin" : ""}/> Actualiser</button>
          </div>
          {transcriptsState.error && <div className="auth-error" role="alert">{transcriptsState.error}</div>}
          {transcriptsState.loading && !transcriptsState.transcripts.length ? <div className="tickets-transcripts-empty">Chargement des transcriptions...</div>
            : transcriptsState.transcripts.length ? <div className="tickets-transcripts-list">
              {transcriptsState.transcripts.map(item => (
                <article className="tickets-transcript-row" key={item.id}>
                  <div className="tickets-transcript-main">
                    <strong>{item.ticket_name || "Ticket"}</strong>
                    <span>Fermé par {item.closed_by || "Inconnu"} · {item.closed_at || "Date inconnue"}</span>
                  </div>
                  <div className="tickets-transcript-actions">
                    <button type="button" className="tickets-transcript-view" onClick={() => setTranscriptsState(current => ({ ...current, selected: item }))}>Consulter</button>
                    {item.pastebin_link && <a href={item.pastebin_link} target="_blank" rel="noreferrer">Pastebin</a>}
                  </div>
                </article>
              ))}
            </div> : <div className="tickets-transcripts-empty">Aucune transcription pour le moment. Elles apparaîtront ici à la fermeture d’un ticket.</div>}
        </section>
        {transcriptsState.selected && <div className="tickets-transcript-modal" role="dialog" aria-modal="true" aria-label={"Transcription " + transcriptsState.selected.ticket_name}>
          <div className="tickets-transcript-modal-card">
            <div className="tickets-transcript-modal-header">
              <div><strong>{transcriptsState.selected.ticket_name}</strong><small>Transcription HTML enregistrée par Exora</small></div>
              <button type="button" onClick={() => setTranscriptsState(current => ({ ...current, selected: null }))} aria-label="Fermer la transcription">✕</button>
            </div>
            <iframe
              title={"Transcription de " + transcriptsState.selected.ticket_name}
              src={"/api/exora/guild/" + encodeURIComponent(selectedGuild.id) + "/tickets/transcripts/" + encodeURIComponent(transcriptsState.selected.id)}
              sandbox=""
              loading="lazy"
            />
          </div>
        </div>}
      </section>}
      {apiState.data && activePage === "captcha" && <section className="captcha-page">
        <div className="section-heading">
          <div><h3>CAPTCHA & Sécurité</h3><p>Configure le système de vérification de <strong>{selectedGuild?.name}</strong>. Les réglages sont propres à ce serveur et ne modifient pas les autres.</p><small className="captcha-server-id">Serveur sélectionné : {selectedGuild?.id}</small></div>
          <button type="button" className="captcha-refresh" onClick={loadCaptchaConfig} disabled={captchaState.loading}><RefreshCw size={14} className={captchaState.loading ? "spin" : ""}/> <span>{captchaState.loading ? "Actualisation..." : "Actualiser"}</span></button>
        </div>
        {captchaState.error && <div className="auth-error" role="alert">{captchaState.error}</div>}
        {captchaState.success && <div className="server-config-success"><Check size={15}/>{captchaState.success}</div>}
        {captchaState.loading && !captchaState.channels.length ? <div className="empty-state">Chargement des paramètres CAPTCHA...</div> : <form className="captcha-config-grid" onSubmit={saveCaptchaConfig}>
          <div className="server-config-card captcha-main-card">
            <div className="server-config-card-heading"><span className="server-config-icon">🔐</span><div><h4>Vérification CAPTCHA</h4><p>Le membre doit recopier le code affiché sur l'image.</p></div></div>
            <label className="captcha-switch-row"><span><strong>Activer le CAPTCHA</strong><small>Demander une vérification à chaque nouvel arrivant.</small></span><input type="checkbox" checked={captchaState.config.enabled} onChange={event => updateCaptchaField("enabled", event.target.checked)}/></label>
            <label className="welcome-editor-field"><span>Salon de vérification</span><select value={captchaState.config.verification_channel_id} onChange={event => updateCaptchaField("verification_channel_id", event.target.value)}><option value="">Choisir un salon...</option>{captchaState.channels.map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}</select></label>
            <label className="welcome-editor-field"><span>Rôle attribué après réussite</span><select value={captchaState.config.role_id} onChange={event => updateCaptchaField("role_id", event.target.value)}><option value="">Choisir un rôle...</option>{captchaState.roles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}</select></label>
            <div className="captcha-inline-fields">
              <label className="welcome-editor-field"><span>Délai (secondes)</span><input type="number" min="30" max="900" value={captchaState.config.timeout_seconds} onChange={event => updateCaptchaField("timeout_seconds", event.target.value)}/></label>
              <label className="welcome-editor-field"><span>Nombre d'essais</span><input type="number" min="1" max="10" value={captchaState.config.max_attempts} onChange={event => updateCaptchaField("max_attempts", event.target.value)}/></label>
            </div>
          </div>
          <div className="server-config-card">
            <div className="server-config-card-heading"><span className="server-config-icon">🛡️</span><div><h4>Protection anti-raid</h4><p>Configure les salons de surveillance de ce serveur.</p></div></div>
            <label className="welcome-editor-field"><span>Salon Honeypot (piège)</span><select value={captchaState.config.honeypot_channel_id} onChange={event => updateCaptchaField("honeypot_channel_id", event.target.value)}><option value="">Désactivé / aucun salon</option>{captchaState.channels.map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}</select></label>
            <label className="welcome-editor-field"><span>Salon des logs</span><select value={captchaState.config.logs_channel_id} onChange={event => updateCaptchaField("logs_channel_id", event.target.value)}><option value="">Aucun salon</option>{captchaState.channels.map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}</select></label>
            <label className="welcome-editor-field"><span>ID du serveur public (exception)</span><input type="text" inputMode="numeric" placeholder="ID Discord du serveur public" value={captchaState.config.public_guild_id} onChange={event => updateCaptchaField("public_guild_id", event.target.value)}/></label>
            <label className="captcha-switch-row"><span><strong>Vérification automatique des membres du serveur public</strong><small>Attribuer directement le rôle aux membres déjà présents dans le serveur public.</small></span><input type="checkbox" checked={captchaState.config.auto_verify_public} onChange={event => updateCaptchaField("auto_verify_public", event.target.checked)}/></label>
            <label className="welcome-editor-field"><span>ID Discord du propriétaire pour les alertes (facultatif)</span><input type="text" inputMode="numeric" placeholder="ID utilisateur Discord" value={captchaState.config.owner_user_id} onChange={event => updateCaptchaField("owner_user_id", event.target.value)}/></label>
          </div>
          <div className="captcha-save-row"><p>Les paramètres sont enregistrés séparément pour chaque serveur Discord.</p><button type="submit" className="server-config-save" disabled={captchaState.saving || captchaState.loading}>{captchaState.saving ? <><RefreshCw size={14} className="spin"/> Enregistrement...</> : <><Check size={15}/> Enregistrer les paramètres</>}</button></div>
        </form>}
      </section>}

      {apiState.data && activePage === "reaction-roles" && <section className="reaction-roles-page">
        <div className="section-heading">
          <div><h3>Rôles par boutons</h3><p>Crée des embeds interactifs pour que les membres obtiennent ou retirent eux-mêmes leurs rôles sur <strong>{selectedGuild?.name}</strong>.</p><small className="captcha-server-id">Configuration indépendante · {selectedGuild?.id}</small></div>
          <div className="reaction-roles-heading-actions">
            <button type="button" className="reaction-roles-refresh" onClick={loadReactionRoles} disabled={reactionRolesState.loading}><RefreshCw size={14} className={reactionRolesState.loading ? "spin" : ""}/> {reactionRolesState.loading ? "Actualisation..." : "Actualiser"}</button>
            <button type="button" className="primary-button" onClick={() => openReactionRoleEditor()}><Plus size={15}/> Créer un panel</button>
          </div>
        </div>
        {reactionRolesState.error && <div className="auth-error" role="alert">{reactionRolesState.error}</div>}
        {reactionRolesState.success && <div className="server-config-success"><Check size={15}/>{reactionRolesState.success}</div>}
        <div className="reaction-roles-note"><strong>À savoir :</strong> Discord autorise 25 boutons maximum par message. Tu peux ajouter autant de rôles que tu veux : Exora répartira automatiquement les rôles sur plusieurs embeds/messages de 25 boutons.</div>
        {reactionRoleEditor.open && <form className="reaction-role-editor" onSubmit={saveReactionRolePanel}>
          <div className="reaction-role-editor-heading"><div><h4>{reactionRoleEditor.mode === "edit" ? "Modifier le panel" : "Nouveau panel de rôles"}</h4><p>Personnalise l'embed puis ajoute autant de rôles que nécessaire.</p></div><button type="button" className="icon-btn" onClick={() => setReactionRoleEditor(current => ({ ...current, open: false }))} title="Fermer">✕</button></div>
          <div className="reaction-role-fields">
            <label className="welcome-editor-field"><span>Salon de publication</span><select value={reactionRoleEditor.channel_id} onChange={event => updateReactionRoleEditor("channel_id", event.target.value)}><option value="">Choisir un salon...</option>{reactionRolesState.channels.map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}</select></label>
            <label className="welcome-editor-field"><span>Titre de l'embed</span><input maxLength={256} value={reactionRoleEditor.title} onChange={event => updateReactionRoleEditor("title", event.target.value)} required/></label>
            <label className="welcome-editor-field reaction-role-description"><span>Description</span><textarea rows={4} maxLength={1000} value={reactionRoleEditor.description} onChange={event => updateReactionRoleEditor("description", event.target.value)} placeholder="Explique aux membres comment choisir leurs rôles..."/></label>
            <label className="welcome-editor-field"><span>Footer (facultatif)</span><input maxLength={2048} value={reactionRoleEditor.footer} onChange={event => updateReactionRoleEditor("footer", event.target.value)} placeholder="Exora • Choix des rôles"/></label>
            <label className="welcome-editor-field"><span>Couleur de l'embed</span><div className="reaction-role-color"><input type="color" value={reactionRoleEditor.color} onChange={event => updateReactionRoleEditor("color", event.target.value)}/><code>{reactionRoleEditor.color.toUpperCase()}</code></div></label>
            <label className="welcome-editor-field"><span>Message au-dessus de l'embed (facultatif)</span><input maxLength={2000} value={reactionRoleEditor.content} onChange={event => updateReactionRoleEditor("content", event.target.value)} placeholder="Ex. Pensez à choisir vos rôles !"/></label>
            <label className="reaction-role-everyone"><input type="checkbox" checked={reactionRoleEditor.mention_everyone} onChange={event => updateReactionRoleEditor("mention_everyone", event.target.checked)}/><span>Autoriser la mention @everyone dans le message d'accompagnement</span></label>
          </div>
          <div className="reaction-role-list-heading"><div><h4>Rôles et boutons</h4><p>{reactionRoleEditor.roles.length} rôle(s) ajouté(s)</p></div><button type="button" className="reaction-role-add" onClick={addReactionRoleEntry}><Plus size={14}/> Ajouter un rôle</button></div>
          {reactionRoleEditor.roles.length === 0 && <div className="empty-state">Aucun rôle ajouté. Clique sur « Ajouter un rôle » pour commencer.</div>}
          <div className="reaction-role-entries">{reactionRoleEditor.roles.map((item, index) => <div className="reaction-role-entry" key={index}>
            <span className="reaction-role-index">{index + 1}</span>
            <label className="welcome-editor-field"><span>Rôle Discord</span><select value={item.role_id} onChange={event => { const selected = reactionRolesState.roles.find(role => role.id === event.target.value); updateReactionRoleEntry(index, { role_id: event.target.value, label: item.label || selected?.name || "" }); }}><option value="">Choisir un rôle...</option>{reactionRolesState.roles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}</select></label>
            <label className="welcome-editor-field"><span>Texte du bouton</span><input maxLength={80} value={item.label} onChange={event => updateReactionRoleEntry(index, { label: event.target.value })} placeholder="Nom du bouton"/></label>
            <label className="welcome-editor-field reaction-role-emoji"><span>Emoji</span><input maxLength={100} value={item.emoji} onChange={event => updateReactionRoleEntry(index, { emoji: event.target.value })} placeholder="🔥"/></label>
            <button type="button" className="reaction-role-remove" onClick={() => removeReactionRoleEntry(index)} title="Retirer ce rôle"><Trash2 size={15}/></button>
          </div>)}</div>
          <div className="reaction-role-editor-footer"><span>Un clic attribue le rôle, un second clic le retire.</span><div><button type="button" className="secondary-button" onClick={() => setReactionRoleEditor(current => ({ ...current, open: false }))}>Annuler</button><button type="submit" className="server-config-save" disabled={reactionRolesState.saving}>{reactionRolesState.saving ? <><RefreshCw size={14} className="spin"/> Enregistrement...</> : <><Check size={15}/> Enregistrer le panel</>}</button></div></div>
        </form>}
        <div className="reaction-role-panels">
          {reactionRolesState.loading && !reactionRolesState.panels.length ? <div className="empty-state">Chargement des panels...</div> : reactionRolesState.panels.length ? reactionRolesState.panels.map(panel => <article className="reaction-role-panel-card" key={panel.id}>
            <div className="reaction-role-panel-top"><span className="reaction-role-panel-color" style={{ background: panel.color || "#5865F2" }}/><div><h4>{panel.title}</h4><p>#{reactionRolesState.channels.find(channel => channel.id === String(panel.channel_id))?.name || "Salon non trouvé"} · {Number((panel.roles || []).length)} rôle(s)</p></div><span className={panel.message_ids?.length ? "reaction-role-status published" : "reaction-role-status"}>{panel.message_ids?.length ? "Publié" : "Brouillon"}</span></div>
            {panel.description && <p className="reaction-role-panel-description">{panel.description}</p>}
            <div className="reaction-role-panel-buttons">{(panel.roles || []).slice(0, 8).map((role, index) => <span key={index}>{role.emoji ? role.emoji + " " : ""}{role.label || role.name}</span>)}{panel.roles?.length > 8 && <span>+{panel.roles.length - 8} autres</span>}</div>
            <div className="reaction-role-panel-actions"><button type="button" className="secondary-button" onClick={() => openReactionRoleEditor(panel)}><Settings size={14}/> Modifier</button><button type="button" className="primary-button" onClick={() => deployReactionRolePanel(panel)} disabled={Boolean(reactionRolesState.deploying)}>{reactionRolesState.deploying === panel.id ? <><RefreshCw size={14} className="spin"/> Publication...</> : <><Send size={14}/> {panel.message_ids?.length ? "Mettre à jour Discord" : "Publier sur Discord"}</>}</button><button type="button" className="reaction-role-delete" onClick={() => deleteReactionRolePanel(panel)} disabled={reactionRolesState.saving}><Trash2 size={14}/> Supprimer</button></div>
          </article>) : <div className="empty-state">Aucun panel de rôles pour ce serveur. Crée ton premier embed pour commencer.</div>}
        </div>
      </section>}
      {apiState.data && activePage === "giveaways" && <section className="giveaways-page">
        <div className="section-heading">
          <div><h3>Giveaways & concours</h3><p>Crée, modifie et clôture tes concours directement depuis Exora.</p></div>
          <div className="giveaways-heading-actions">
            <button type="button" className="members-refresh giveaways-refresh" onClick={loadGiveaways} disabled={giveawaysState.loading}><RefreshCw size={14} className={giveawaysState.loading ? "spin" : ""}/> Actualiser</button>
            <button type="button" className="primary-button giveaways-create" disabled={!giveawaysState.enabled} onClick={() => setGiveawayEditor({ open: true, mode: "create", item: null, saving: false, error: "" })}><Plus size={15}/> Créer un concours</button>
          </div>
        </div>
        {!giveawaysState.enabled && <div className="giveaways-notice">Le module Giveaways est désactivé. Active-le dans Modules pour publier de nouveaux concours.</div>}
        {giveawaysState.error && <div className="auth-error" role="alert">{giveawaysState.error}</div>}
        <div className="giveaways-stats-grid">
          <article className="giveaways-stat-card"><span><Gift size={15}/> Concours en cours</span><strong>{giveawaysState.stats.active_count}</strong><small>Giveaways actifs enregistrés</small></article>
          <article className="giveaways-stat-card"><span><Trophy size={15}/> Concours terminés</span><strong>{giveawaysState.stats.ended_count}</strong><small>Derniers concours archivés</small></article>
          <article className="giveaways-stat-card"><span><Users size={15}/> Participations</span><strong>{giveawaysState.stats.participants_active}</strong><small>Sur les concours en cours</small></article>
        </div>
        <div className="giveaways-list-panel">
          <div className="giveaways-panel-heading"><div><h4>🎁 Concours en cours</h4><p>Les concours actifs publiés sur Discord.</p></div></div>
          {giveawaysState.loading && !giveawaysState.active.length ? <div className="giveaways-empty">Chargement des concours…</div> : giveawaysState.active.length ? <div className="giveaways-list">{giveawaysState.active.map(item => <article className="giveaway-row" key={item.id}>
            <div className="giveaway-row-main">
              <div className="giveaway-title-line"><strong>{item.name}</strong><span className="giveaway-status-active">En cours</span></div>
              <p>{item.reward}</p>
              <small>{item.channel_name} · Créé par {item.host_name} · {item.participants} participant{item.participants > 1 ? "s" : ""} · {item.winner_count} gagnant{item.winner_count > 1 ? "s" : ""}</small>
              <small><Clock size={12}/> Fin : {item.end_time ? new Date(item.end_time * 1000).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "Date inconnue"}</small>
            </div>
            <div className="giveaway-actions">
              <button type="button" onClick={() => setGiveawayDetail(item)}><Users size={13}/> Participants</button>
              <button type="button" onClick={() => setGiveawayEditor({ open: true, mode: "edit", item, saving: false, error: "" })}><Settings size={13}/> Modifier</button>
              <button type="button" className="giveaway-end-button" disabled={giveawayEditor.saving} onClick={() => endGiveaway(item)}><Trophy size={13}/> Terminer</button>
              <a href={item.message_url} target="_blank" rel="noreferrer">Discord <ArrowRight size={13}/></a>
            </div>
          </article>)}</div> : <div className="giveaways-empty">Aucun concours en cours sur ce serveur.</div>}
        </div>
        <div className="giveaways-list-panel">
          <div className="giveaways-panel-heading"><div><h4>🏆 Historique récent</h4><p>Les 20 derniers concours terminés.</p></div></div>
          {giveawaysState.history.length ? <div className="giveaways-list">{giveawaysState.history.map(item => <article className="giveaway-row giveaway-row-ended" key={item.id}>
            <div className="giveaway-row-main">
              <div className="giveaway-title-line"><strong>{item.name}</strong><span className="giveaway-status-ended">Terminé</span></div>
              <p>{item.reward}</p>
              <small>{item.channel_name} · {item.participants} participant{item.participants > 1 ? "s" : ""} · {item.winner_count} gagnant{item.winner_count > 1 ? "s" : ""} prévu{item.winner_count > 1 ? "s" : ""}</small>
              <small>Gagnant(s) : {item.winners?.length ? item.winners.map(winner => winner.name).join(", ") : "Non disponible"}</small>
            </div>
            <a href={item.message_url} target="_blank" rel="noreferrer">Voir sur Discord <ArrowRight size={13}/></a>
          </article>)}</div> : <div className="giveaways-empty">Aucun concours terminé dans l’historique.</div>}
        </div>
        {giveawayEditor.open && <div className="giveaway-modal" role="dialog" aria-modal="true" aria-label={giveawayEditor.mode === "edit" ? "Modifier un concours" : "Créer un concours"}>
          <form className="giveaway-modal-card" onSubmit={submitGiveawayForm}>
            <div className="giveaway-modal-header"><div><strong>{giveawayEditor.mode === "edit" ? "Modifier le concours" : "Créer un concours"}</strong><small>Les changements sont publiés directement sur Discord.</small></div><button type="button" onClick={() => setGiveawayEditor({ open: false, mode: "create", item: null, saving: false, error: "" })}>✕</button></div>
            <div className="giveaway-modal-body">
              {giveawayEditor.error && <div className="auth-error">{giveawayEditor.error}</div>}
              <label>Titre du concours<input name="name" required maxLength="180" defaultValue={giveawayEditor.item?.name || ""} placeholder="Ex. Concours de Noël"/></label>
              <label>Récompense<input name="reward" required maxLength="500" defaultValue={giveawayEditor.item?.reward || ""} placeholder="Ex. Une carte cadeau de 20 €"/></label>
              <label>Description<textarea name="description" rows="3" maxLength="3500" defaultValue={giveawayEditor.item?.description || ""} placeholder="Explique les conditions et les détails du concours…"/></label>
              {giveawayEditor.mode === "create" && <label>Salon Discord<select name="channel_id" required defaultValue=""><option value="" disabled>Choisir un salon textuel</option>{(apiState.data.channels || []).filter(channel => channel.type === "text").map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}</select></label>}
              <div className="giveaway-form-grid">
                <label>Nombre de gagnants<input name="winner_count" type="number" min="1" max="20" required defaultValue={giveawayEditor.item?.winner_count || 1}/></label>
                <label>Date et heure de fin<input name="end_time" type="datetime-local" required defaultValue={toLocalDateTime(giveawayEditor.item?.end_time)}/></label>
              </div>
            </div>
            <div className="giveaway-modal-footer"><button type="button" className="secondary-button" onClick={() => setGiveawayEditor({ open: false, mode: "create", item: null, saving: false, error: "" })}>Annuler</button><button type="submit" className="primary-button" disabled={giveawayEditor.saving}>{giveawayEditor.saving ? "Enregistrement…" : giveawayEditor.mode === "edit" ? "Enregistrer les modifications" : "Publier le concours"}</button></div>
          </form>
        </div>}
        {giveawayDetail && <div className="giveaway-modal" role="dialog" aria-modal="true" aria-label="Participants au concours">
          <div className="giveaway-modal-card giveaway-detail-card">
            <div className="giveaway-modal-header"><div><strong>Participants — {giveawayDetail.name}</strong><small>{giveawayDetail.participants} inscrit(s)</small></div><button type="button" onClick={() => setGiveawayDetail(null)}>✕</button></div>
            <div className="giveaway-modal-body giveaway-participant-list">
              {giveawayDetail.participant_list?.length ? giveawayDetail.participant_list.map(user => <div key={user.id}><span>{user.name}</span><small>{user.id}</small></div>) : <div className="giveaways-empty">Aucun participant pour le moment.</div>}
            </div>
            <div className="giveaway-modal-footer"><button type="button" className="secondary-button" onClick={() => setGiveawayDetail(null)}>Fermer</button></div>
          </div>
        </div>}
      </section>}
      {apiState.data && activePage === "modules" && <section className="module-management">
        <div className="section-heading">
          <div><h3>Modules du serveur</h3><p>Active ou désactive les fonctionnalités pour ce serveur. Tes réglages et tes données sont conservés.</p></div>
          <span className="updated"><span className="live-dot"/> Synchronisé avec Orion</span>
        </div>
        <div className="modules-overview">
          <div className="modules-overview-main"><span>MODULES ACTIFS</span><strong>{enabledModulesCount}<small> / {moduleEntries.length}</small></strong></div>
          <div className="modules-overview-progress"><div style={{ width: (moduleEntries.length ? enabledModulesCount / moduleEntries.length * 100 : 0) + "%" }}/></div>
          <div className="modules-overview-caption">{enabledModulesCount === moduleEntries.length ? "Toutes les fonctionnalités sont activées." : (moduleEntries.length - enabledModulesCount) + " fonctionnalité(s) désactivée(s) sur ce serveur."}</div>
        </div>
        <div className="modules-toolbar">
          <label className="modules-search"><Search size={16}/><input value={moduleSearch} onChange={event => setModuleSearch(event.target.value)} placeholder="Rechercher un module..."/></label>
          <div className="modules-filters">
            {[
              ["all", "Tous"],
              ["enabled", "Activés"],
              ["disabled", "Désactivés"],
              ["Sécurité", "Sécurité"],
              ["Communauté", "Communauté"],
              ["Intelligence artificielle", "IA"],
              ["Notifications", "Notifications"],
              ["Modération", "Modération"],
            ].map(([value, label]) => <button key={value} type="button" className={moduleFilter === value ? "active" : ""} onClick={() => setModuleFilter(value)}>{label}</button>)}
          </div>
        </div>
        <div className="modules-grid">
          {filteredModules.map(([key, enabled]) => {
            const info = moduleLabels[key] || [key.replaceAll("_", " "), "Paramètre de module Exora.", "Autres"];
            return <article className="module-card" key={key}>
              <div className="module-card-top">
                <div className="module-icon large purple"><Bot size={19}/></div>
                <button className={enabled ? "toggle on" : "toggle"} type="button" role="switch" aria-checked={!!enabled} aria-label={"Activer " + info[0]} disabled={!!savingModule} onClick={() => toggleModule(key)}><span/></button>
              </div>
              <div className="module-group">{info[2]}</div>
              <h3>{info[0]}</h3>
              <p>{info[1]}</p>
              <div className="module-card-bottom">
                <span className={savingModule === key ? "module-saving-label" : enabled ? "enabled-label" : "disabled-label"}><i/>{savingModule === key ? "Enregistrement..." : enabled ? "Activé" : "Désactivé"}</span>
                <span className="updated">Exora</span>
              </div>
            </article>;
          })}
          {!filteredModules.length && <div className="modules-empty"><Package size={22}/><strong>Aucun module trouvé</strong><span>Essaie une autre recherche ou un autre filtre.</span><button type="button" onClick={() => { setModuleSearch(""); setModuleFilter("all"); }}>Réinitialiser les filtres</button></div>}
        </div>
      </section>}
      {apiState.data && ["moderation-logs", "moderation-infractions", "moderation-automatic"].includes(activePage) && <section className="moderation-settings">
        <div className="section-heading"><div><h3>{moderationTab === "logs" ? "Logs des actions" : moderationTab === "infractions" ? "Infractions" : "Actions automatiques"}</h3><p>Historique et suivi des événements de modération du serveur.</p></div></div>
        {moderationTab === "logs" && <div className="moderation-panel moderation-logs-panel">
          <div className="section-heading moderation-logs-heading">
            <div><h4>📜 Historique des actions</h4><p>{moderationLogsState.total.toLocaleString("fr-FR")} action{moderationLogsState.total > 1 ? "s" : ""} enregistrée{moderationLogsState.total > 1 ? "s" : ""} · Les plus récentes en premier</p></div>
            <button className="members-refresh" type="button" onClick={loadModerationLogs} disabled={moderationLogsState.loading}><RefreshCw size={14}/></button>
          </div>
          {moderationLogsState.error && <div className="auth-error">{moderationLogsState.error}</div>}
          <div className="members-table-wrap">
            <table className="members-table moderation-logs-table">
              <thead><tr><th>Action</th><th>Membre concerné</th><th>Modérateur</th><th>Motif</th><th>Date</th></tr></thead>
              <tbody>
                {moderationLogsState.loading && !moderationLogsState.logs.length ? <tr><td colSpan="5" className="members-empty">Chargement des logs...</td></tr>
                  : moderationLogsState.logs.length ? moderationLogsState.logs.map((entry, index) => <tr key={String(entry.timestamp) + "-" + index}>
                    <td><span className="moderation-action-label">{entry.action}</span></td>
                    <td><strong>{entry.member || (entry.user_id ? "Utilisateur (" + entry.user_id + ")" : "Inconnu")}</strong></td>
                    <td>{entry.moderator || (entry.moderator_id ? "Utilisateur (" + entry.moderator_id + ")" : "Inconnu")}</td>
                    <td className="moderation-reason-cell">{entry.reason || "Aucune raison indiquée"}</td>
                    <td className="moderation-date-cell">{entry.date || "Date inconnue"}</td>
                  </tr>) : <tr><td colSpan="5" className="members-empty">Aucune action de modération enregistrée pour le moment.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>}
        {moderationTab === "infractions" && <div className="moderation-panel moderation-infractions-panel">
          <div className="infractions-summary-grid">
            <article className="infractions-summary-card"><span>AVERTISSEMENTS ENREGISTRÉS</span><strong>{moderationInfractionsState.total.toLocaleString("fr-FR")}</strong><small>Dans ce serveur</small></article>
            <article className="infractions-summary-card"><span>MEMBRES CONCERNÉS</span><strong>{moderationInfractionsState.membersAffected.toLocaleString("fr-FR")}</strong><small>Avec au moins un avertissement</small></article>
          </div>
          <div className="section-heading moderation-logs-heading">
            <div><h4>⚠️ Historique des avertissements</h4><p>{filteredInfractions.length.toLocaleString("fr-FR")} résultat{filteredInfractions.length > 1 ? "s" : ""} affiché{filteredInfractions.length > 1 ? "s" : ""} · Du plus récent au plus ancien</p></div>
            <button className="members-refresh" type="button" onClick={loadModerationInfractions} disabled={moderationInfractionsState.loading}><RefreshCw size={14}/></button>
          </div>
          <form className="members-search infractions-search" onSubmit={event => event.preventDefault()}>
            <Search size={16}/>
            <input aria-label="Rechercher une infraction" placeholder="Rechercher un membre, un modérateur, un motif ou un ID..." value={infractionsQuery} onChange={event => setInfractionsQuery(event.target.value)}/>
            {infractionsQuery && <button type="button" onClick={() => setInfractionsQuery("")}>Effacer</button>}
          </form>
          {moderationInfractionsState.error && <div className="auth-error" role="alert">{moderationInfractionsState.error}</div>}
          <div className="members-table-wrap">
            <table className="members-table moderation-infractions-table">
              <thead><tr><th>Membre</th><th>Motif de l'avertissement</th><th>Modérateur</th><th>Total membre</th><th>Date</th></tr></thead>
              <tbody>
                {moderationInfractionsState.loading && !moderationInfractionsState.infractions.length ? <tr><td colSpan="5" className="members-empty">Chargement des infractions...</td></tr>
                  : filteredInfractions.length ? filteredInfractions.map(entry => <tr key={entry.id}>
                    <td><strong>{entry.member || "Membre inconnu"}</strong><small className="infraction-member-id">ID : {entry.member_id}</small></td>
                    <td className="moderation-reason-cell">{entry.reason || "Aucune raison indiquée"}</td>
                    <td>{entry.moderator || "Inconnu"}</td>
                    <td><span className="infraction-count">{Number(entry.member_total || 0)}</span></td>
                    <td className="moderation-date-cell">{entry.date || "Date inconnue"}</td>
                  </tr>) : <tr><td colSpan="5" className="members-empty"><AlertTriangle size={22}/><strong>{infractionsQuery ? "Aucun résultat" : "Aucun avertissement enregistré"}</strong><span>{infractionsQuery ? "Essaie un autre terme de recherche." : "Les avertissements apparaîtront ici lorsqu'Exora en enregistrera."}</span></td></tr>}
              </tbody>
            </table>
          </div>
        </div>}
        {moderationTab === "automatic" && <div className="moderation-panel moderation-automatic-panel">
          <div className="infractions-summary-grid automatic-summary-grid">
            <article className="infractions-summary-card"><span>ÉVÉNEMENTS ENREGISTRÉS</span><strong>{automaticActionsState.total.toLocaleString("fr-FR")}</strong><small>Les 500 plus récents</small></article>
            <article className="infractions-summary-card"><span>ANTI-RAID</span><strong>{(automaticActionsCounts["Anti-Raid"] || 0).toLocaleString("fr-FR")}</strong><small>Alertes de vagues d'arrivées</small></article>
            <article className="infractions-summary-card"><span>ANTI-SPAM</span><strong>{(automaticActionsCounts["Anti-Spam"] || 0).toLocaleString("fr-FR")}</strong><small>Détections de messages répétitifs</small></article>
            <article className="infractions-summary-card"><span>ANTI-PUB</span><strong>{(automaticActionsCounts["Anti-Pub"] || 0).toLocaleString("fr-FR")}</strong><small>Invitations bloquées</small></article>
          </div>
          <div className="section-heading moderation-logs-heading">
            <div><h4>🤖 Journal des protections automatiques</h4><p>{filteredAutomaticActions.length.toLocaleString("fr-FR")} événement{filteredAutomaticActions.length > 1 ? "s" : ""} affiché{filteredAutomaticActions.length > 1 ? "s" : ""} · Du plus récent au plus ancien</p></div>
            <button className="members-refresh" type="button" onClick={loadAutomaticActions} disabled={automaticActionsState.loading}><RefreshCw size={14}/></button>
          </div>
          <div className="automatic-actions-toolbar">
            <form className="members-search infractions-search" onSubmit={event => event.preventDefault()}>
              <Search size={16}/>
              <input aria-label="Rechercher une action automatique" placeholder="Rechercher un membre, un motif, un salon..." value={automaticActionsQuery} onChange={event => setAutomaticActionsQuery(event.target.value)}/>
              {automaticActionsQuery && <button type="button" onClick={() => setAutomaticActionsQuery("")}>Effacer</button>}
            </form>
            <label className="automatic-actions-filter"><span>Protection</span><select value={automaticActionsFilter} onChange={event => setAutomaticActionsFilter(event.target.value)}><option value="all">Toutes les protections</option><option value="Anti-Raid">Anti-Raid</option><option value="Anti-Spam">Anti-Spam</option><option value="Anti-Pub">Anti-Pub</option></select></label>
          </div>
          {automaticActionsState.error && <div className="auth-error" role="alert">{automaticActionsState.error}</div>}
          <div className="members-table-wrap">
            <table className="members-table moderation-automatic-table">
              <thead><tr><th>Protection</th><th>Membre concerné</th><th>Détection</th><th>Action prise</th><th>Salon</th><th>Date</th></tr></thead>
              <tbody>
                {automaticActionsState.loading && !automaticActionsState.events.length ? <tr><td colSpan="6" className="members-empty">Chargement des événements...</td></tr>
                  : filteredAutomaticActions.length ? filteredAutomaticActions.map(entry => <tr key={entry.id}>
                    <td><span className="moderation-action-label">{entry.system}</span></td>
                    <td><strong>{entry.member || (entry.member_id ? "Utilisateur (" + entry.member_id + ")" : "Non identifié")}</strong></td>
                    <td className="moderation-reason-cell"><strong>{entry.reason || "Détection automatique"}</strong>{entry.details && <small className="automatic-event-details">{entry.details}</small>}</td>
                    <td>{entry.action || "Action inconnue"}</td>
                    <td>{entry.channel || "—"}</td>
                    <td className="moderation-date-cell">{entry.date || "Date inconnue"}</td>
                  </tr>) : <tr><td colSpan="6" className="members-empty"><strong>{automaticActionsState.loading ? "Actualisation..." : "Aucun événement automatique"}</strong><span>{automaticActionsQuery || automaticActionsFilter !== "all" ? "Modifie les filtres pour afficher d'autres événements." : "Les détections Anti-Raid, Anti-Spam et Anti-Pub apparaîtront ici."}</span></td></tr>}
              </tbody>
            </table>
          </div>
        </div>}
      </section>}
      {apiState.data && activePage === "moderation-config" && <section className="moderation-settings">
        <div className="section-heading">
          <div><h3>Configuration de la modération</h3><p>Personnalise les journaux et les protections de ton serveur.</p></div>
          <span className="updated"><span className="live-dot"/> Paramètres Exora</span>
        </div>
        {(() => {
          const settings = apiState.data.config?.module_settings || {};
          const security = apiState.data.config?.security || {};
          const channels = (apiState.data.channels || []).filter(channel => ["text", "news"].includes(String(channel.type).toLowerCase()));
          const channelOptions = (selected) => <>
            <option value="">Aucun salon</option>
            {channels.map(channel => <option key={channel.id} value={channel.id}>{channel.name}</option>)}
          </>;
          return <form className="moderation-form" onSubmit={saveModerationSettings}>
            <div className="moderation-panel">
              <div className="moderation-panel-heading"><span className="moderation-panel-icon">📜</span><div><h4>Journaux de modération</h4><p>Choisis où Exora publie les actions de modération.</p></div></div>
              <label className="setting-field"><span>Salon des logs</span><select name="log_channel_id" defaultValue={settings.mod_logs?.log_channel_id || ""}>{channelOptions(settings.mod_logs?.log_channel_id)}</select></label>
              <label className="setting-check"><input type="checkbox" name="include_ai_logs" defaultChecked={settings.mod_logs?.include_ai_logs !== false}/><span>Inclure les événements de modération liés à l'IA</span></label>
            </div>
            <div className="moderation-panel">
              <div className="moderation-panel-heading"><span className="moderation-panel-icon">🚨</span><div><h4>Salon des alertes de sécurité</h4><p>Salon commun aux protections anti-raid, anti-spam et anti-publicité.</p></div></div>
              <label className="setting-field"><span>Salon des alertes</span><select name="alert_channel_id" defaultValue={security.alert_channel_id ? String(security.alert_channel_id) : settings.anti_raid?.alert_channel_id || ""}>{channelOptions(security.alert_channel_id)}</select></label>
            </div>
            <div className="moderation-panel">
              <div className="moderation-panel-heading"><span className="moderation-panel-icon">🛡️</span><div><h4>Protection anti-raid</h4><p>Détecte les arrivées inhabituelles de membres.</p></div></div>
              <label className="setting-check"><input type="checkbox" name="anti_raid_enabled" defaultChecked={settings.anti_raid?.enabled !== false}/><span>Activer la protection anti-raid</span></label>
              <div className="setting-fields-row">
                <label className="setting-field"><span>Arrivées maximum</span><input type="number" name="raid_join_limit" min="2" max="50" defaultValue={settings.anti_raid?.join_limit ?? 6}/></label>
                <label className="setting-field"><span>Fenêtre (secondes)</span><input type="number" name="raid_window_sec" min="3" max="120" defaultValue={settings.anti_raid?.window_sec ?? 12}/></label>
              </div>
            </div>
            <div className="moderation-panel">
              <div className="moderation-panel-heading"><span className="moderation-panel-icon">💬</span><div><h4>Protection anti-spam</h4><p>Détecte les envois répétés de messages.</p></div></div>
              <label className="setting-check"><input type="checkbox" name="anti_spam_enabled" defaultChecked={settings.anti_spam?.enabled !== false}/><span>Activer la protection anti-spam</span></label>
              <div className="setting-fields-row">
                <label className="setting-field"><span>Messages maximum</span><input type="number" name="spam_msg_limit" min="2" max="30" defaultValue={settings.anti_spam?.msg_limit ?? 5}/></label>
                <label className="setting-field"><span>Fenêtre (secondes)</span><input type="number" name="spam_window_sec" min="2" max="60" defaultValue={settings.anti_spam?.window_sec ?? 7}/></label>
              </div>
              <label className="setting-check"><input type="checkbox" name="spam_delete_msg" defaultChecked={settings.anti_spam?.delete_msg !== false}/><span>Supprimer les messages détectés comme spam</span></label>
            </div>
            <div className="moderation-panel">
              <div className="moderation-panel-heading"><span className="moderation-panel-icon">🔗</span><div><h4>Protection anti-publicité</h4><p>Contrôle les invitations et les publicités non autorisées.</p></div></div>
              <label className="setting-check"><input type="checkbox" name="anti_pub_enabled" defaultChecked={settings.anti_pub?.enabled !== false}/><span>Activer la protection anti-publicité</span></label>
              <label className="setting-check"><input type="checkbox" name="anti_pub_allow_staff" defaultChecked={settings.anti_pub?.allow_staff !== false}/><span>Autoriser les invitations publiées par le staff</span></label>
              <label className="setting-check"><input type="checkbox" name="anti_pub_delete_msg" defaultChecked={settings.anti_pub?.delete_msg !== false}/><span>Supprimer les publicités détectées</span></label>
            </div>
            <div className="moderation-save-row">
              <span className="moderation-feedback">{moderationMessage}</span>
              <button className="moderation-save-button" type="submit" disabled={savingModeration}>{savingModeration ? "Enregistrement..." : "Enregistrer les paramètres"} <ArrowRight size={15}/></button>
            </div>
          </form>;
        })()}
      </section>}
            {activePage === "creator" && !creatorState.loading && !creatorState.isCreator && <div className="auth-error">Cette page est réservée au créateur du bot Exora.</div>}
      {activePage === "creator" && creatorState.isCreator && <section className="creator-center-section">
        <div className="section-heading">
          <div><div className="eyebrow">ESPACE PRIVÉ</div><h3>Centre de contrôle Exora</h3><p>Surveille l'état du bot et diagnostique tous les serveurs où il est présent.</p></div>
          {creatorState.unlocked && <button className="secondary-button" onClick={lockCreator}><ShieldCheck size={15}/> Verrouiller</button>}
        </div>
        {creatorState.error && <div className="auth-error" role="alert">{creatorState.error}</div>}
        {creatorState.success && <div className="success-message">{creatorState.success}</div>}
        {!creatorState.totpEnabled && <div className="creator-security-card">
          <div className="creator-security-icon"><ShieldCheck size={24}/></div>
          <h4>Activer la double authentification</h4>
          <p>Associe une application comme Google Authenticator, Microsoft Authenticator ou Authy. La clé sera chiffrée sur le serveur Exora.</p>
          {!creatorState.secret ? <button className="primary-button" onClick={startCreatorSetup} disabled={creatorState.busy}>{creatorState.busy ? "Préparation..." : "Configurer l'authentification"}</button> : <>
            <label className="creator-secret-label">Clé de configuration</label>
            <code className="creator-secret">{creatorState.secret}</code>
            <label className="creator-secret-label">Code à six chiffres</label>
            <input className="creator-code-input" inputMode="numeric" maxLength="6" value={creatorState.code} onChange={event => setCreatorState(current => ({ ...current, code: event.target.value.replace(/\\D/g, "").slice(0, 6) }))} placeholder="000000"/>
            <button className="primary-button" onClick={confirmCreatorSetup} disabled={creatorState.busy || creatorState.code.length !== 6}>Confirmer et activer</button>
          </>}
        </div>}
        {creatorState.totpEnabled && !creatorState.unlocked && <div className="creator-security-card">
          <div className="creator-security-icon"><ShieldCheck size={24}/></div>
          <h4>Déverrouiller le Centre de contrôle</h4>
          <p>Valide le CAPTCHA puis saisis le code actuel de ton application d'authentification.</p>
          <div id="creator-turnstile" className="creator-turnstile"></div>
          {!import.meta.env.VITE_TURNSTILE_SITE_KEY && <p className="creator-config-warning">La clé publique Turnstile doit être configurée dans les variables d'environnement Cloudflare Pages.</p>}
          <label className="creator-secret-label">Code d'authentification</label>
          <input className="creator-code-input" inputMode="numeric" maxLength="6" value={creatorState.code} onChange={event => setCreatorState(current => ({ ...current, code: event.target.value.replace(/\\D/g, "").slice(0, 6) }))} placeholder="000000"/>
          <button className="primary-button" onClick={unlockCreator} disabled={creatorState.busy || creatorState.code.length !== 6 || !creatorState.captchaToken}>{creatorState.busy ? "Vérification..." : "Déverrouiller"}</button>
        </div>}
        {creatorState.unlocked && <>
          <div className="creator-overview-grid">
            <article className="creator-stat-card"><span>Serveurs Exora</span><strong>{creatorState.overview?.guild_count ?? "—"}</strong><small>Serveurs où le bot est présent</small></article>
            <article className="creator-stat-card"><span>Membres cumulés</span><strong>{creatorState.overview?.total_members?.toLocaleString("fr-FR") ?? "—"}</strong><small>Somme des membres des serveurs</small></article>
            <article className="creator-stat-card"><span>État du bot</span><strong className={creatorState.overview?.bot_ready ? "creator-status-ok" : "creator-status-warning"}>{creatorState.overview?.bot_ready ? "En ligne" : "Hors ligne"}</strong><small>{creatorState.overview?.bot_name || "Exora"}</small></article>
          </div>
          <div className="creator-servers-heading"><div><h4>Serveurs connectés</h4><p>Ouvre un dashboard pour consulter sa configuration et ses problèmes.</p></div><button className="refresh-button" onClick={loadCreatorOverview}><RefreshCw size={14}/> Actualiser</button></div>
          <div className="creator-server-list">
            {(creatorState.overview?.servers || []).map(server => <article className="creator-server-card" key={server.id}>
              <div className="creator-server-identity creator-server-id-row">
                <div><button className={"creator-server-id " + (server.status === "ok" ? "ok" : "warning")} onClick={() => setExpandedDiagnosticGuild(current => current === server.id ? "" : server.id)} aria-expanded={expandedDiagnosticGuild === server.id} title="Afficher les diagnostics du serveur">{server.id}</button><small>{server.member_count.toLocaleString("fr-FR")} membres</small></div>
                <span className={"creator-health-label " + (server.status === "ok" ? "ok" : "warning")}>{server.status === "ok" ? "Fonctionnel" : (server.issues?.length || 0) + " problème(s)"}</span>
              </div>
              {server.issues?.length > 0 && <ul className="creator-issues">{server.issues.map((issue,index) => <li key={index}>{issue.message}</li>)}</ul>}
              {expandedDiagnosticGuild === server.id && <div className="creator-diagnostics">
                <h5>Diagnostics et logs récents</h5>
                {server.issues?.length > 0 && <div className="creator-diagnostic-block"><strong>Problèmes détectés</strong>{server.issues.map((issue,index) => <p key={index}>{issue.message}</p>)}</div>}
                {(server.diagnostic_logs || []).length ? <ul className="creator-diagnostic-logs">{server.diagnostic_logs.map((entry,index) => <li key={index}><time>{entry.timestamp ? new Date(entry.timestamp * 1000).toLocaleString("fr-FR") : "Date inconnue"}</time><strong>{entry.category || "Journal"}</strong><span>{entry.message || "Événement enregistré"}</span>{entry.user_id && <small>Membre : {entry.user_id}</small>}</li>)}</ul> : <p className="creator-no-logs">Aucun log de sécurité ou de modération enregistré pour ce serveur.</p>}
              </div>}
              <button className="primary-button" onClick={() => openCreatorServer(server)}>Ouvrir le dashboard <ArrowRight size={15}/></button>
            </article>)}
            {!creatorState.overview?.servers?.length && <div className="creator-empty">Aucun serveur détecté pour le moment.</div>}
          </div>
        </>}
      </section>}
      {activePage !== "creator" && <div className="server-actions"><button className="refresh-button" onClick={loadSession}><RefreshCw size={15}/> Actualiser</button>{selectedGuild && <button className="continue-button" onClick={connectSelectedGuild} disabled={apiState.loading}>{apiState.loading ? "Connexion..." : apiState.data ? "Recharger" : "Continuer"} <ArrowRight size={16}/></button>}</div>}
      {activePage !== "creator" && <div className="auth-security"><ShieldCheck size={15}/> Tes identifiants Discord ne sont jamais affichés sur le site.</div>}
    </section>
    <footer className="auth-footer">© 2026 Exora · Control Center</footer>
  </main>;
}


function CommandsPage() {
  const [registry, setRegistry] = useState(null);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    fetch("/commands.json", { cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error("Impossible de charger le registre.");
        const data = await response.json();
        if (!Array.isArray(data.categories)) throw new Error("Registre invalide.");
        setRegistry(data);
      })
      .catch(() => setLoadError("Le registre des commandes est momentanément indisponible."));
  }, []);

  const categories = registry?.categories || [];
  const normalizedQuery = query.trim().toLocaleLowerCase("fr");
  const visibleCategories = categories
    .filter(category => activeCategory === "all" || category.name === activeCategory)
    .map(category => ({
      ...category,
      commands: category.commands.filter(command => {
        const haystack = [command.name, command.args, command.description, category.name].join(" ").toLocaleLowerCase("fr");
        return !normalizedQuery || haystack.includes(normalizedQuery);
      }),
    }))
    .filter(category => category.commands.length > 0);
  const commandCount = categories.reduce((total, category) => total + category.commands.length, 0);
  const visibleCount = visibleCategories.reduce((total, category) => total + category.commands.length, 0);

  return <main className="commands-page">
    <header className="commands-header">
      <a className="landing-brand" href="/" aria-label="Retour à l’accueil Exora"><span className="landing-brand-mark"><ExoraAvatar size={24}/></span><span>exora<span className="brand-dot">.</span></span></a>
      <a className="policy-back" href="/"><ArrowRight size={15}/> Retour à l’accueil</a>
    </header>
    <section className="commands-hero">
      <div className="commands-eyebrow"><Code size={15}/> CENTRE DE COMMANDES</div>
      <h1>Tout Exora, <em>à portée de commande.</em></h1>
      <p>Retrouve les commandes du bot, leurs paramètres et leur utilité. Utilise la recherche pour trouver rapidement ce dont tu as besoin.</p>
      <div className="commands-stats">
        <div><strong>{commandCount || "—"}</strong><span>commandes répertoriées</span></div>
        <div><strong>{categories.length || "—"}</strong><span>catégories</span></div>
        <div><strong>Discord</strong><span>commandes slash et mentions</span></div>
      </div>
    </section>
    <section className="commands-browser">
      <div className="commands-toolbar">
        <div className="commands-search-wrap"><Search size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Rechercher une commande, un mot-clé..." aria-label="Rechercher une commande"/></div>
        <span className="commands-result-count">{visibleCount} résultat{visibleCount > 1 ? "s" : ""}</span>
      </div>
      <div className="commands-filters">
        <button className={activeCategory === "all" ? "active" : ""} onClick={() => setActiveCategory("all")}>Toutes</button>
        {categories.map(category => <button key={category.name} className={activeCategory === category.name ? "active" : ""} onClick={() => setActiveCategory(category.name)}>{category.name}</button>)}
      </div>
      {loadError ? <div className="commands-empty">{loadError}</div> : !registry ? <div className="commands-empty">Chargement des commandes…</div> : visibleCategories.length === 0 ? <div className="commands-empty">Aucune commande ne correspond à ta recherche.</div> :
        <div className="commands-category-list">
          {visibleCategories.map(category => <section className="commands-category" key={category.name}>
            <div className="commands-category-heading"><h2>{category.name}</h2><span>{category.commands.length} commande{category.commands.length > 1 ? "s" : ""}</span></div>
            <div className="commands-items">
              {category.commands.map(command => {
                const restricted = category.mod_only || command.description.includes("🔒");
                return <article className="commands-item" key={command.name}>
                  <div className="commands-item-main">
                    <div className="commands-item-title"><code>{command.name}</code>{command.args && <span className="commands-args">{command.args}</span>}</div>
                    <p>{command.description.replace("🔒 ", "")}</p>
                  </div>
                  {restricted && <span className="commands-restricted"><ShieldCheck size={12}/> Modération</span>}
                </article>;
              })}
            </div>
          </section>)}
        </div>
      }
      <p className="commands-footnote"><ShieldCheck size={14}/> Certaines commandes sont réservées aux modérateurs ou administrateurs selon les permissions du serveur.</p>
    </section>
    <footer className="landing-footer commands-footer"><a className="landing-footer-brand" href="/"><span className="landing-brand-mark"><ExoraAvatar size={23}/></span><strong>exora<span>.</span></strong></a><nav><a href="/politique">Politique d’utilisation</a><a href="/confidentialite">Confidentialité</a><a href="/commandes" aria-current="page">Commandes</a><a href="/aide">Problème ?</a></nav><small>© 2027 Exora. Tous droits réservés.</small></footer>
  </main>;
}

function PolicyPage() {
  return <main className="policy-page">
    <header className="policy-header">
      <a className="landing-brand" href="/" aria-label="Retour à l’accueil Exora"><span className="landing-brand-mark"><ExoraAvatar size={24}/></span><span>exora<span className="brand-dot">.</span></span></a>
      <a className="policy-back" href="/"> <ArrowRight size={15}/> Retour à l’accueil</a>
    </header>

    <section className="policy-hero">
      <div className="policy-eyebrow"><ShieldCheck size={15}/> CADRE D’UTILISATION</div>
      <h1>Politique <em>d’utilisation.</em></h1>
      <p>Quelques règles simples pour utiliser Exora dans de bonnes conditions et comprendre les limites du service.</p>
      <small>Dernière mise à jour : 1er janvier 2027</small>
    </section>

    <div className="policy-layout">
      <aside className="policy-notice">
        <ShieldCheck size={21}/>
        <strong>Un projet indépendant, en évolution</strong>
        <p>Exora est développé et amélioré avec soin, mais il reste un projet indépendant. Son fonctionnement ne peut pas être garanti sans interruption ni erreur.</p>
      </aside>

      <article className="policy-content">
        <section>
          <span className="policy-number">01</span>
          <div><h2>À propos d’Exora</h2>
          <p>Exora est un bot destiné à aider les administrateurs et les membres de serveurs Discord à gérer, protéger et animer leurs communautés. Il est conçu et maintenu par un développeur indépendant, et non par une grande entreprise disposant d’une équipe de support permanente.</p>
          <p>Le bot et son tableau de bord évoluent au fil du temps. Des fonctionnalités peuvent être ajoutées, modifiées, limitées ou retirées afin d’améliorer le service.</p></div>
        </section>

        <section>
          <span className="policy-number">02</span>
          <div><h2>Disponibilité et dysfonctionnements</h2>
          <p>Exora est fourni dans la mesure des moyens disponibles, sans garantie de disponibilité permanente, de fonctionnement sans erreur ni compatibilité avec toutes les configurations de serveurs.</p>
          <p>Des bugs, erreurs, retards, interruptions, maintenances, pertes de connexion ou indisponibilités peuvent survenir, notamment en raison d’une mise à jour, d’un hébergeur, d’un service externe ou de Discord.</p>
          <p>Le développeur fait son possible pour corriger les problèmes signalés et améliorer la fiabilité du bot, mais ne peut pas promettre qu’une panne sera évitée ou qu’une correction sera immédiate.</p></div>
        </section>

        <section>
          <span className="policy-number">03</span>
          <div><h2>Limitation de responsabilité</h2>
          <p>Dans les limites autorisées par la loi, le développeur ne pourra être tenu responsable des conséquences indirectes liées à l’utilisation ou à l’indisponibilité d’Exora, notamment d’une perte d’activité, d’une interruption de service, d’une configuration incorrecte ou d’un dysfonctionnement d’un service tiers.</p>
          <p>L’utilisateur reste responsable de l’administration de son serveur Discord, des permissions accordées au bot, de ses réglages et de la conservation de ses informations importantes. Il lui appartient de vérifier régulièrement ses paramètres et de conserver ses propres sauvegardes lorsque cela est nécessaire.</p>
          <p>Cette politique ne supprime pas les droits et responsabilités qui ne peuvent pas être exclus ou limités par la loi applicable.</p></div>
        </section>

        <section>
          <span className="policy-number">04</span>
          <div><h2>Utilisation correcte du service</h2>
          <p>En utilisant Exora, tu t’engages à respecter les règles de Discord ainsi que les lois applicables. Tu ne dois pas utiliser le bot pour harceler, frauder, menacer, diffuser du contenu illégal, contourner les protections de Discord ou perturber volontairement le service.</p>
          <p>Tu es responsable des actions réalisées avec les commandes et les fonctionnalités que tu configures sur ton serveur, ainsi que des permissions que tu accordes à Exora.</p></div>
        </section>

        <section>
          <span className="policy-number">05</span>
          <div><h2>Services externes</h2>
          <p>Exora dépend en partie de services tiers, notamment Discord, de son API et de son infrastructure d’hébergement. Ces services disposent de leurs propres conditions, règles et périodes d’indisponibilité.</p>
          <p>Le développeur d’Exora ne contrôle pas ces services et ne peut pas garantir leur disponibilité, leurs modifications ou leur bon fonctionnement.</p></div>
        </section>

        <section>
          <span className="policy-number">06</span>
          <div><h2>Évolutions et suspension</h2>
          <p>Le développeur peut mettre à jour, modifier, suspendre ou arrêter tout ou partie d’Exora, temporairement ou définitivement, notamment pour des raisons techniques, de sécurité ou de maintenance.</p>
          <p>En cas d’utilisation abusive ou susceptible de nuire au service, l’accès à certaines fonctionnalités peut être limité ou suspendu.</p></div>
        </section>

        <section>
          <span className="policy-number">07</span>
          <div><h2>Modifications de cette politique</h2>
          <p>Cette politique peut être mise à jour pour refléter les évolutions d’Exora ou de son fonctionnement. La version publiée sur cette page est la version applicable à la date de consultation. Pense à la consulter de temps en temps.</p></div>
        </section>

        <section>
          <span className="policy-number">08</span>
          <div><h2>Une question ou un problème ?</h2>
          <p>Si tu rencontres un bug ou si tu as une question concernant Exora, tu peux utiliser la rubrique « Problème ? » du site ou contacter le support communautaire lorsqu’il est disponible. Les signalements détaillés aident à identifier et corriger les problèmes.</p></div>
        </section>
      </article>
    </div>

    <footer className="landing-footer policy-footer"><a className="landing-footer-brand" href="/"><span className="landing-brand-mark"><ExoraAvatar size={23}/></span><strong>exora<span>.</span></strong></a><nav><a href="/politique" aria-current="page">Politique d’utilisation</a><a href="/confidentialite">Confidentialité</a><a href="/commandes">Commandes</a><a href="/aide">Problème ?</a></nav><small>© 2027 Exora. Tous droits réservés.</small></footer>
  </main>;
}


function PrivacyPage() {
  return <main className="policy-page">
    <header className="policy-header">
      <a className="landing-brand" href="/" aria-label="Retour à l’accueil Exora"><span className="landing-brand-mark"><ExoraAvatar size={24}/></span><span>exora<span className="brand-dot">.</span></span></a>
      <a className="policy-back" href="/"> <ArrowRight size={15}/> Retour à l’accueil</a>
    </header>
    <section className="policy-hero">
      <div className="policy-eyebrow"><ShieldCheck size={15}/> DONNÉES PERSONNELLES</div>
      <h1>Politique de <em>confidentialité.</em></h1>
      <p>Cette page explique quelles informations peuvent être traitées par Exora, pourquoi elles le sont et comment exercer tes droits.</p>
      <small>Dernière mise à jour : 1er janvier 2027</small>
    </section>
    <div className="policy-layout">
      <aside className="policy-notice"><ShieldCheck size={21}/><strong>Transparence et maîtrise</strong><p>Les données utilisées dépendent des fonctionnalités activées et des réglages choisis par les administrateurs de chaque serveur.</p></aside>
      <article className="policy-content">
        <section><span className="policy-number">01</span><div><h2>Responsable du traitement</h2><p>Exora est un bot Discord et un tableau de bord développés et maintenus par un développeur indépendant. Pour toute question relative à la confidentialité ou aux données traitées par Exora, utilise la rubrique « Problème ? » accessible depuis le site.</p></div></section>
        <section><span className="policy-number">02</span><div><h2>Données susceptibles d’être traitées</h2><p>Selon les fonctionnalités utilisées, Exora peut traiter des identifiants Discord (utilisateur, serveur, salon et rôle), des noms d’utilisateur et pseudonymes, ainsi que des paramètres nécessaires au fonctionnement du bot et du tableau de bord.</p><p>Les modules activés peuvent également traiter des informations liées aux commandes, aux niveaux et à l’expérience, aux anniversaires, aux tickets, aux giveaways, aux rôles, à la modération et aux journaux d’activité. Les contenus de messages peuvent être examinés lorsque cela est nécessaire au fonctionnement d’une commande ou d’une fonctionnalité activée, par exemple les réactions à des mots ou la protection anti-spam.</p><p>Si une intégration externe est connectée depuis le dashboard, les informations d’autorisation et les données nécessaires à cette intégration peuvent également être traitées.</p></div></section>
        <section><span className="policy-number">03</span><div><h2>Pourquoi ces données sont-elles utilisées ?</h2><p>Les données sont utilisées pour exécuter les commandes et modules demandés, appliquer les réglages des serveurs, assurer la modération et la sécurité, afficher les statistiques et classements, gérer les interactions communautaires et permettre la connexion au tableau de bord.</p><p>Exora ne doit pas être utilisé pour collecter des informations sans rapport avec ses fonctionnalités. Les administrateurs restent responsables des modules qu’ils activent et des informations qu’ils choisissent d’y saisir.</p></div></section>
        <section><span className="policy-number">04</span><div><h2>Stockage, sécurité et partage</h2><p>Les données nécessaires au fonctionnement peuvent être enregistrées dans les systèmes techniques utilisés par Exora et son hébergement. Des mesures raisonnables sont mises en œuvre pour protéger ces informations, sans qu’une sécurité absolue puisse être garantie.</p><p>Les données peuvent transiter par Discord et par les prestataires techniques ou services externes indispensables aux fonctionnalités activées. Elles ne sont pas publiées volontairement à des tiers par le développeur, sauf lorsque cela est nécessaire au fonctionnement du service, imposé par la loi ou demandé par l’utilisateur.</p></div></section>
        <section><span className="policy-number">05</span><div><h2>Durée de conservation</h2><p>Les informations sont conservées aussi longtemps que nécessaire au fonctionnement des fonctionnalités concernées, au maintien de leurs réglages ou à la gestion des journaux utiles. Les durées peuvent varier selon le type de donnée et le module utilisé. Certaines données peuvent être supprimées lors de la désactivation ou de la suppression d’une fonctionnalité, sans que cela garantisse l’effacement instantané de toutes les sauvegardes techniques.</p></div></section>
        <section><span className="policy-number">06</span><div><h2>Vos choix et vos droits</h2><p>Les administrateurs peuvent désactiver les modules dont ils n’ont pas besoin et modifier les informations configurées dans le dashboard, lorsque ces options sont disponibles. Pour demander l’accès, la rectification ou la suppression de données personnelles, ou poser une question sur leur traitement, contacte le développeur via la rubrique « Problème ? » du site en précisant le serveur et les informations concernées.</p><p>Les demandes seront examinées dans les conditions et limites prévues par la réglementation applicable. Une vérification peut être nécessaire avant toute intervention.</p></div></section>
        <section><span className="policy-number">07</span><div><h2>Services tiers et Discord</h2><p>Exora fonctionne avec Discord et peut proposer des intégrations externes. Ces services ont leurs propres politiques de confidentialité et conditions d’utilisation. Le développeur d’Exora ne contrôle pas leurs pratiques de traitement des données ; consulte leurs documents officiels pour en savoir plus.</p></div></section>
        <section><span className="policy-number">08</span><div><h2>Mineurs</h2><p>Exora est destiné à être utilisé dans le cadre de serveurs Discord. Les utilisateurs doivent respecter les conditions d’âge et les règles de Discord ainsi que la réglementation applicable dans leur pays.</p></div></section>
        <section><span className="policy-number">09</span><div><h2>Modifications de cette politique</h2><p>Cette politique peut évoluer avec les fonctionnalités d’Exora, ses prestataires ou la réglementation. La version publiée sur cette page est la version en vigueur à la date indiquée en haut de page.</p></div></section>
      </article>
    </div>
    <footer className="landing-footer policy-footer"><a className="landing-footer-brand" href="/"><span className="landing-brand-mark"><ExoraAvatar size={23}/></span><strong>exora<span>.</span></strong></a><nav><a href="/politique">Politique d’utilisation</a><a href="/confidentialite" aria-current="page">Confidentialité</a><a href="/confidentialite">Confidentialité</a><a href="/commandes">Commandes</a><a href="/aide">Problème ?</a></nav><small>© 2027 Exora. Tous droits réservés.</small></footer>
  </main>;
}

function LandingPage() {
  const login = () => { window.location.href = "/dashboard"; };
  const invite = "/api/bot/invite";

  useEffect(() => {
    const targets = document.querySelectorAll(".landing-reveal");
    if (!("IntersectionObserver" in window)) {
      targets.forEach(target => target.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        } else {
          entry.target.classList.remove("is-visible");
        }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -35px 0px" });
    targets.forEach(target => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return <main className="landing-page">
    <header className="landing-header">
      <a className="landing-brand" href="/" aria-label="Exora, accueil"><span className="landing-brand-mark"><ExoraAvatar size={24}/></span><span>exora<span className="brand-dot">.</span></span></a>
      <nav className="landing-nav"><a className="landing-invite" href={invite} target="_blank" rel="noreferrer">Ajouter le bot <ArrowRight size={16}/></a><button className="landing-dashboard" onClick={login}>Dashboard <ArrowRight size={16}/></button></nav>
    </header>
    <section className="landing-hero">
      <div className="landing-hero-copy">
        <div className="landing-kicker"><span/> LE BOT DISCORD QUI FAIT LA DIFFÉRENCE</div>
        <h1>Ton serveur.<br/><em>Tes règles.</em><br/>Un seul bot.</h1>
        <p>Avec Exora, donne à ton serveur les outils pour grandir, rassembler et rester organisé. La gestion devient simple, la communauté fait le reste.</p>
        <div className="landing-hero-actions"><a className="landing-invite landing-primary" href={invite} target="_blank" rel="noreferrer">Ajouter Exora à Discord <ArrowRight size={17}/></a><button className="landing-secondary" onClick={login}>Découvrir le dashboard</button></div>
        <div className="landing-trust"><span><ShieldCheck size={15}/> Gestion centralisée</span><span><Zap size={15}/> Simple à configurer</span></div>
      </div>
      <div className="landing-visual" aria-label="Illustration du tableau de bord Exora">
        <div className="landing-orbit orbit-one"/><div className="landing-orbit orbit-two"/>
        <div className="landing-glow-ball"><ExoraAvatar size={112}/><Sparkles className="landing-spark" size={25}/></div>
        <div className="landing-float-card landing-float-top"><span className="landing-mini-icon"><Users size={17}/></span><span><strong>Communauté</strong><small>Tout ton serveur réuni</small></span><i/></div>
        <div className="landing-float-card landing-float-bottom"><span className="landing-mini-icon purple"><ShieldCheck size={17}/></span><span><strong>Protection active</strong><small>Ton serveur sous contrôle</small></span><i/></div>
        <div className="landing-dash-preview"><div className="preview-top"><span/><span/><span/><b>EXORA CONTROL</b></div><div className="preview-body"><div className="preview-side"><i/><i/><i/><i/></div><div className="preview-main"><strong>Vue d'ensemble</strong><small>Bienvenue sur ton espace serveur</small><div className="preview-stats"><span/><span/><span/></div><div className="preview-chart"><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="preview-lines"><i/><i/><i/></div></div></div></div>
      </div>
    </section>
    <section className="landing-features">
      <div className="landing-section-heading landing-reveal"><span>TOUT AU MÊME ENDROIT</span><h2>Plus de possibilités.<br/><em>Moins de complications.</em></h2><p>Les outils essentiels pour faire vivre et protéger ta communauté.</p></div>
      <div className="landing-feature-list">
        <article className="landing-feature-row landing-reveal">
          <div className="landing-feature-name"><span className="feature-icon feature-purple"><ShieldCheck size={27}/></span><h3>Modération<br/>&amp; sécurité</h3></div>
          <div className="landing-feature-arrow"><ArrowRight size={22}/></div>
          <p>Garde un espace sain grâce aux outils de modération et aux protections automatiques.</p>
        </article>
        <article className="landing-feature-row reverse landing-reveal">
          <p>Fais participer tes membres avec les niveaux, événements, anniversaires et classements.</p>
          <div className="landing-feature-arrow"><ArrowRight size={22}/></div>
          <div className="landing-feature-name"><span className="feature-icon feature-blue"><Users size={27}/></span><h3>Une communauté<br/>active</h3></div>
        </article>
        <article className="landing-feature-row landing-reveal">
          <div className="landing-feature-name"><span className="feature-icon feature-pink"><MessageSquare size={27}/></span><h3>Des outils<br/>personnalisés</h3></div>
          <div className="landing-feature-arrow"><ArrowRight size={22}/></div>
          <p>Crée tes commandes, configure tes réactions et adapte Exora à ton serveur.</p>
        </article>
        <article className="landing-feature-row reverse landing-reveal">
          <p>Retrouve tes réglages et tes statistiques dans un dashboard clair et centralisé.</p>
          <div className="landing-feature-arrow"><ArrowRight size={22}/></div>
          <div className="landing-feature-name"><span className="feature-icon feature-gold"><Sparkles size={27}/></span><h3>Une gestion<br/>simplifiée</h3></div>
        </article>
      </div>
    </section>
    <footer className="landing-footer"><a className="landing-footer-brand" href="/"><span className="landing-brand-mark"><ExoraAvatar size={23}/></span><strong>exora<span>.</span></strong></a><nav><a href="/politique">Politique d'utilisation</a><a href="/confidentialite">Confidentialité</a><a href="/commandes">Commandes</a><a href="/aide">Problème ?</a></nav><small>© 2027 Exora. Tous droits réservés.</small></footer>
  </main>;
}

function DiscordMark() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.7 5.3A18.2 18.2 0 0 0 15.2 4l-.6 1.2a16.7 16.7 0 0 0-5.2 0L8.8 4a18.2 18.2 0 0 0-4.5 1.3C1.5 9.5.7 13.6 1.1 17.7a18.3 18.3 0 0 0 5.5 2.8l1.2-2a11.8 11.8 0 0 1-1.9-.9l.5-.4a13 13 0 0 0 11.2 0l.5.4a11.8 11.8 0 0 1-1.9.9l1.2 2a18.3 18.3 0 0 0 5.5-2.8c.5-4.8-.8-8.8-3.2-12.4ZM8.7 14.8c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Zm6.6 0c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Z"/></svg>;
}
