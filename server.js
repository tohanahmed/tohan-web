require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    name: "TOHAN WEB",
    service: "dashboard"
  });
});

app.get("/api/config", (req, res) => {
  res.json({
    discordConfigured: false,
    spotifyConfigured: false
  });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("TOHAN WEB running on port " + PORT);
});
