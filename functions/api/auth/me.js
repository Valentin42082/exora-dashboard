import { cookie, json, unseal } from "../../_lib/auth.js";

const MANAGE_GUILD = 1n << 5n;
const ADMINISTRATOR = 1n << 3n;

export async function onRequestGet({ request, env }) {
  const session = await unseal(cookie(request, "exora_session"), env.SESSION_SECRET);
  if (!session?.accessToken || session.expiresAt <= Date.now()) {
    return json({ authenticated: false }, 401);
  }

  const headers = { Authorization: `Bearer ${session.accessToken}` };
  const [userResponse, guildsResponse] = await Promise.all([
    fetch("https://discord.com/api/users/@me", { headers }),
    fetch("https://discord.com/api/users/@me/guilds", { headers }),
  ]);

  if (userResponse.status === 401 || guildsResponse.status === 401) {
    return json({ authenticated: false, error: "session_expired" }, 401);
  }
  if (!userResponse.ok || !guildsResponse.ok) {
    return json({ authenticated: false, error: "discord_api_error" }, 502);
  }

  const user = await userResponse.json();
  const allGuilds = await guildsResponse.json();
  const manageableGuilds = allGuilds.filter(guild => {
    try {
      const permissions = BigInt(guild.permissions);
      return (permissions & ADMINISTRATOR) !== 0n || (permissions & MANAGE_GUILD) !== 0n;
    } catch {
      return false;
    }
  }).map(guild => ({
    id: guild.id,
    name: guild.name,
    icon: guild.icon,
    owner: guild.owner,
    permissions: guild.permissions,
  }));

  return json({
    authenticated: true,
    user: {
      id: user.id,
      username: user.username,
      globalName: user.global_name,
      avatar: user.avatar,
    },
    guilds: manageableGuilds,
  });
}
