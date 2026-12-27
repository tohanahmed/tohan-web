
require("dotenv").config();

const express = require("express");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const REDIRECT_URI = process.env.DISCORD_REDIRECT_URI ||
  "https://tohan-web-production.up.railway.app/auth/discord/callback";
const SESSION_SECRET = process.env.SESSION_SECRET || CLIENT_SECRET;

app.set("trust proxy", 1);
app.use(express.json());
app.use(express.static(__dirname));

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/"
};

function sign(value) {
  return crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(value)
    .digest("base64url");
}

function createSession(user) {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  return payload + "." + sign(payload);
}

function getCookies(req) {
  const result = {};
  (req.headers.cookie || "").split(";").forEach(item => {
    const parts = item.trim().split("=");
    const key = parts.shift();
    if (key) result[key] = parts.join("=");
  });
  return result;
}

function getUser(req) {
  try {
    const value = getCookies(req).tohan_session;
    if (!value) return null;

    const [payload, signature] = value.split(".");
    if (!payload || !signature) return null;

    const expected = Buffer.from(sign(payload));
    const received = Buffer.from(signature);

    if (
      expected.length !== received.length ||
      !crypto.timingSafeEqual(expected, received)
    ) return null;

    return JSON.parse(
      Buffer.from(payload, "base64url").toString()
    );
  } catch {
    return null;
  }
}

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    name: "TOHAN WEB",
    service: "dashboard"
  });
});

app.get("/api/config", (req, res) => {
  res.json({
    discordConfigured: Boolean(CLIENT_ID && CLIENT_SECRET),
    spotifyConfigured: Boolean(
      process.env.SPOTIFY_CLIENT_ID &&
      process.env.SPOTIFY_CLIENT_SECRET
    )
  });
});

app.get("/api/me", (req, res) => {
  const user = getUser(req);

  if (!user) {
    return res.json({ loggedIn: false, user: null });
  }

  res.json({ loggedIn: true, user });
});

app.get("/auth/discord", (req, res) => {
  if (!CLIENT_ID || !CLIENT_SECRET || !SESSION_SECRET) {
    return res.status(500).send("Discord OAuth2 is not configured.");
  }

  const state = crypto.randomBytes(32).toString("hex");

  res.cookie("tohan_oauth_state", state, {
    ...COOKIE_OPTIONS,
    maxAge: 300000
  });

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: "identify",
    state
  });

  res.redirect(
    "https://discord.com/oauth2/authorize?" + params.toString()
  );
});

app.get("/auth/discord/callback", async (req, res) => {
  try {
    const { code, state, error } = req.query;
    const cookies = getCookies(req);

    res.clearCookie("tohan_oauth_state", COOKIE_OPTIONS);

    if (error || !code || !state ||
        !cookies.tohan_oauth_state ||
        state !== cookies.tohan_oauth_state) {
      return res.status(400).send("Discord authorization failed. Please try again.");
    }

    const tokenResponse = await fetch(
      "https://discord.com/api/oauth2/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          client_id: CLIENT_ID,
          client_secret: CLIENT_SECRET,
          grant_type: "authorization_code",
          code,
          redirect_uri: REDIRECT_URI
        })
      }
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      return res.status(401).send("Could not complete Discord login.");
    }

    const profileResponse = await fetch(
      "https://discord.com/api/users/@me",
      {
        headers: {
          Authorization: "Bearer " + tokenData.access_token
        }
      }
    );

    const profile = await profileResponse.json();

    if (!profileResponse.ok) {
      return res.status(401).send("Could not load Discord profile.");
    }

    const user = {
      id: profile.id,
      username: profile.username,
      global_name: profile.global_name,
      avatar: profile.avatar
        ? `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png`
        : null
    };

    res.cookie("tohan_session", createSession(user), {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.redirect("/");
  } catch (err) {
    console.error("Discord OAuth error:", err.message);
    res.status(500).send("Discord login error. Please try again.");
  }
});

app.post("/auth/logout", (req, res) => {
  res.clearCookie("tohan_session", COOKIE_OPTIONS);
  res.json({ success: true });
});

app.use((req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("TOHAN WEB running on port " + PORT);
});
