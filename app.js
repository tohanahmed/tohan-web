
const title = document.getElementById("page-title");

const names = {
  overview: "Overview",
  spotify: "Spotify Activity",
  gaming: "Gaming Presence",
  builder: "Activity Builder"
};

function go(tab) {
  title.textContent = names[tab] || "Overview";

  document.querySelectorAll(".nav").forEach(n =>
    n.classList.toggle("active", n.dataset.tab === tab)
  );

  const target = document.getElementById(tab);

  if (target && tab !== "overview") {
    target.scrollIntoView({ behavior: "smooth", block: "center" });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

document.querySelectorAll("[data-tab]").forEach(b =>
  b.addEventListener("click", () => go(b.dataset.tab))
);

document.querySelectorAll("[data-go]").forEach(b =>
  b.addEventListener("click", () => go(b.dataset.go))
);

document.getElementById("preview-btn").addEventListener("click", () => {
  const name =
    document.getElementById("activity-name").value.trim() ||
    "My Custom Activity";

  const details =
    document.getElementById("activity-details").value.trim() ||
    "Activity details";

  document.getElementById("preview-result").textContent =
    `Preview: ${name} — ${details}`;
});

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
      const user = data.user;

      discordState.textContent = "Connected";
      connectButton.textContent = "Disconnect";

      let profile = document.getElementById("discord-profile");

      if (!profile) {
        profile = document.createElement("div");
        profile.id = "discord-profile";
        profile.className = "discord-profile";
        connectButton.parentElement.appendChild(profile);
      }

      profile.innerHTML = "";

      if (user.avatar) {
        const avatar = document.createElement("img");
        avatar.src = user.avatar;
        avatar.alt = "Discord Avatar";
        avatar.width = 42;
        avatar.height = 42;
        avatar.style.borderRadius = "50%";
        profile.appendChild(avatar);
      }

      const username = document.createElement("span");
      username.textContent = user.global_name || user.username;
      profile.appendChild(username);

    } else {
      discordState.textContent = "Not connected";
      connectButton.textContent = "Connect Discord";

      const profile = document.getElementById("discord-profile");
      if (profile) profile.remove();
    }
  } catch (error) {
    console.error("Discord status error:", error);
  }
}

connectButton.addEventListener("click", async () => {
  const connected = discordState.textContent === "Connected";

  if (!connected) {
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

fetch("/api/health")
  .then(response => response.json())
  .then(data => console.log("Connected:", data.name))
  .catch(error => console.error(error));

loadDiscord();

const spotifyButton = document.getElementById("spotify-load");

spotifyButton.addEventListener("click", () => {
  const input = document.getElementById("spotify-link");
  const result = document.getElementById("spotify-result");

  const link = input.value.trim();

  const match = link.match(
    /^https:\/\/open\.spotify\.com\/playlist\/([a-zA-Z0-9]+)(?:\?.*)?$/
  );

  if (!match) {
    result.textContent = "Please enter a valid Spotify playlist link.";
    return;
  }

  const playlistId = match[1];

  const iframe = document.createElement("iframe");

  iframe.src = `https://open.spotify.com/embed/playlist/${playlistId}?theme=0`;
  iframe.width = "100%";
  iframe.height = "380";
  iframe.style.border = "0";
  iframe.style.borderRadius = "12px";
  iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
  iframe.loading = "lazy";
  iframe.title = "Spotify Playlist";

  result.replaceChildren(iframe);
});
