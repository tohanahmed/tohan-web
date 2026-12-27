
const title = document.getElementById("page-title");

const names = {
  overview: "Overview",
  gaming: "Gaming Presence",
  spotify: "Spotify Player",
  builder: "Custom Rich Presence",
  profile: "Profile Control"
};

// Navigation
function go(tab) {
  document.querySelectorAll(".page-section").forEach(section => {
    section.classList.toggle("hidden", section.id !== tab);
  });

  document.querySelectorAll(".nav").forEach(button => {
    button.classList.toggle("active", button.dataset.tab === tab);
  });

  title.textContent = names[tab] || "Overview";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-tab]").forEach(button => {
  button.addEventListener("click", () => go(button.dataset.tab));
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => go(button.dataset.go));
});

// Discord OAuth connection
const connectButton = document.getElementById("connect");
const discordState = document.getElementById("discord-state");

async function loadDiscord() {
  try {
    const response = await fetch("/api/me", {
      credentials: "include",
      cache: "no-store"
    });

    const data = await response.json();

    if (data.loggedIn && data.user) {
      discordState.textContent = "Connected";
      connectButton.textContent = "Disconnect";

      let profile = document.getElementById("discord-profile");

      if (!profile) {
        profile = document.createElement("div");
        profile.id = "discord-profile";
        profile.className = "discord-profile";
        connectButton.parentElement.appendChild(profile);
      }

      profile.replaceChildren();

      if (data.user.avatar) {
        const avatar = document.createElement("img");
        avatar.src = data.user.avatar;
        avatar.alt = "Discord Avatar";
        avatar.width = 36;
        avatar.height = 36;
        avatar.style.borderRadius = "50%";
        profile.appendChild(avatar);
      }

      const username = document.createElement("span");
      username.textContent =
        data.user.global_name || data.user.username;
      profile.appendChild(username);
    } else {
      discordState.textContent = "Not connected";
      connectButton.textContent = "Connect Discord";

      document.getElementById("discord-profile")?.remove();
    }
  } catch (error) {
    console.error("Discord status error:", error);
  }
}

connectButton.addEventListener("click", async () => {
  if (discordState.textContent !== "Connected") {
    window.location.href = "/auth/discord";
    return;
  }

  try {
    await fetch("/auth/logout", {
      method: "POST",
      credentials: "include"
    });

    await loadDiscord();
  } catch (error) {
    console.error("Discord logout error:", error);
  }
});

// Timer helper
function createTimer(elementId) {
  let startedAt = Date.now();
  const element = document.getElementById(elementId);

  function update() {
    const seconds = Math.floor((Date.now() - startedAt) / 1000);
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    element.textContent =
      String(minutes).padStart(2, "0") + ":" +
      String(remaining).padStart(2, "0") + " elapsed";
  }

  update();
  const interval = setInterval(update, 1000);

  return {
    reset() {
      startedAt = Date.now();
      update();
    },
    stop() {
      clearInterval(interval);
    }
  };
}

const gameTimer = createTimer("game-elapsed");
const rpcTimer = createTimer("rpc-elapsed");

// Platform search
const platformSearch = document.getElementById("platform-search");
const platformSelect = document.getElementById("platform");

const allPlatforms = Array.from(platformSelect.options).map(option => ({
  value: option.value,
  text: option.textContent
}));

platformSearch.addEventListener("input", () => {
  const query = platformSearch.value.toLowerCase();

  platformSelect.replaceChildren();

  allPlatforms
    .filter(item => item.text.toLowerCase().includes(query))
    .forEach(item => {
      const option = document.createElement("option");
      option.value = item.value;
      option.textContent = item.text;
      platformSelect.appendChild(option);
    });
});

// Game preview
document.getElementById("game-preview-btn").addEventListener("click", () => {
  const name =
    document.getElementById("game-name").value.trim() ||
    "My Game";

  const details =
    document.getElementById("game-details").value.trim() ||
    "Playing";

  const platform = platformSelect.value;
  const image = document.getElementById("game-image").value.trim();

  document.getElementById("game-preview-name").textContent = name;
  document.getElementById("game-preview-platform").textContent =
    "Playing · " + platform;
  document.getElementById("game-preview-details").textContent = details;

  const art = document.getElementById("game-art");

  if (/^https?:\/\//i.test(image)) {
    art.style.backgroundImage = `url("${image.replace(/["\\]/g, "")}")`;
    art.textContent = "";
  } else {
    art.style.backgroundImage = "";
    art.textContent = "GAME ART";
  }

  gameTimer.reset();
});

document.getElementById("game-reset").addEventListener("click", () => {
  gameTimer.reset();
});

// Spotify embed player
const spotifyLink = document.getElementById("spotify-link");
const spotifyResult = document.getElementById("spotify-result");
const spotifyMessage = document.getElementById("spotify-message");

function loadSpotify() {
  const link = spotifyLink.value.trim();
  let parsed;

  try {
    parsed = new URL(link);
  } catch {
    spotifyMessage.textContent = "Please enter a valid Spotify link.";
    return;
  }

  if (
    parsed.hostname !== "open.spotify.com" &&
    parsed.hostname !== "www.open.spotify.com"
  ) {
    spotifyMessage.textContent = "Use a link from open.spotify.com.";
    return;
  }

  const parts = parsed.pathname.split("/").filter(Boolean);
  const allowed = ["playlist", "album", "track", "artist", "show", "episode"];

  if (parts.length < 2 || !allowed.includes(parts[0])) {
    spotifyMessage.textContent = "Unsupported Spotify link type.";
    return;
  }

  const type = parts[0];
  const id = parts[1];

  if (!/^[a-zA-Z0-9]+$/.test(id)) {
    spotifyMessage.textContent = "Invalid Spotify link.";
    return;
  }

  const iframe = document.createElement("iframe");
  iframe.src = `https://open.spotify.com/embed/${type}/${id}?theme=0`;
  iframe.title = "Spotify Player";
  iframe.width = "100%";
  iframe.height = "380";
  iframe.loading = "lazy";
  iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";

  spotifyResult.replaceChildren(iframe);
  spotifyMessage.textContent = "Spotify player loaded.";
  document.getElementById("spotify-state").textContent = "Player loaded";
}

document.getElementById("spotify-load").addEventListener("click", loadSpotify);

document.getElementById("spotify-search-btn").addEventListener("click", () => {
  const query = document.getElementById("spotify-search").value.trim();

  if (!query) {
    spotifyMessage.textContent = "Enter a song or artist name first.";
    return;
  }

  window.open(
    "https://open.spotify.com/search/" + encodeURIComponent(query),
    "_blank",
    "noopener,noreferrer"
  );
});

// Custom RPC preview
document.getElementById("preview-btn").addEventListener("click", () => {
  const value = id => document.getElementById(id).value.trim();

  const type = value("activity-type") || "Playing";
  const name = value("activity-name") || "My Custom Activity";
  const details = value("activity-details") || "Activity details";
  const state = value("activity-state") || "State preview";
  const image = value("large-image");

  document.getElementById("rpc-type").textContent = type;
  document.getElementById("preview-title").textContent = name;
  document.getElementById("preview-details").textContent = details;
  document.getElementById("preview-state").textContent = state;

  const art = document.getElementById("rpc-art");

  if (/^https?:\/\//i.test(image)) {
    art.style.backgroundImage = `url("${image.replace(/["\\]/g, "")}")`;
    art.textContent = "";
  } else {
    art.style.backgroundImage = "";
    art.textContent = "TW";
  }

  const buttons = document.getElementById("rpc-buttons");
  buttons.replaceChildren();

  [
    [value("button-one"), value("button-one-url")],
    [value("button-two"), value("button-two-url")]
  ].forEach(([label, url]) => {
    if (!label || !/^https?:\/\//i.test(url)) return;

    const link = document.createElement("a");
    link.textContent = label;
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    buttons.appendChild(link);
  });

  rpcTimer.reset();
  document.getElementById("rpc-state").textContent = "Preview updated";
});

document.getElementById("rpc-reset").addEventListener("click", () => {
  rpcTimer.reset();
});

// Profile preview only
function updateProfilePreview() {
  const status = document.getElementById("profile-status").value;
  const device = document.getElementById("profile-device").value;

  document.getElementById("profile-preview").textContent =
    status + " · " + device;
}

document.getElementById("profile-status").addEventListener(
  "change",
  updateProfilePreview
);

document.getElementById("profile-device").addEventListener(
  "change",
  updateProfilePreview
);

// Health check
fetch("/api/health")
  .then(response => response.json())
  .then(data => console.log("Connected:", data.name))
  .catch(error => console.error("Health check:", error));

loadDiscord();
updateProfilePreview();
