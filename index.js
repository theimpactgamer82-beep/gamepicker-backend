const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// 🔑 Replace with your Steam API key
const STEAM_API_KEY = 'YOUR_STEAM_API_KEY';

app.use(cors());
app.use(bodyParser.json());

// Convert Steam username (vanity) to SteamID64
async function getSteamID64(username) {
  const url = `https://api.steampowered.com/ISteamUser/ResolveVanityURL/v1/?key=${STEAM_API_KEY}&vanityurl=${username}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.response.success === 1) {
    return data.response.steamid;
  }
  return null; // invalid username
}

// Endpoint: get owned games
app.post('/getOwnedGames', async (req, res) => {
  try {
    let { steamIdOrUsername } = req.body;
    let steamId64 = steamIdOrUsername;

    // Convert username to SteamID64 if needed
    if (!/^\d{17}$/.test(steamIdOrUsername)) {
      steamId64 = await getSteamID64(steamIdOrUsername);
      if (!steamId64) return res.json({ games: [] });
    }

    const url = `https://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${STEAM_API_KEY}&steamid=${steamId64}&include_appinfo=true`;
    const response = await fetch(url);
    const data = await response.json();

    const games = data.response?.games?.map(g => ({
      name: g.name,
      appid: g.appid,
    })) || [];

    res.json({ games });
  } catch (err) {
    console.error(err);
    res.status(500).json({ games: [] });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
