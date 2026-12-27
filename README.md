# TOHAN WEB

A Discord presence dashboard starter built with Node.js and Express.

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`
3. Copy `.env.example` to `.env`
4. Run `npm start`
5. Open `http://localhost:3000`

## Railway
Deploy this repository as a Node.js service. Railway will use `npm start`.
Set environment variables in Railway before enabling OAuth integrations.

## Current starter features
- Responsive dark dashboard UI
- Spotify and Gaming activity preview panels
- RPC-style activity builder preview (visual only)
- Backend health endpoint at `/api/health`

OAuth login and live Spotify / Discord integrations are not enabled yet. Add official OAuth credentials and callback routes before using those features. Never use user account tokens or self-bots.
