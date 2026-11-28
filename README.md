# Farm Buddy 🌱
A voice-first farming assistant prototype for farmers in India.

## Run with Docker (recommended)
1. Install Docker Desktop / Docker Engine and Compose.
2. In this folder run: `docker compose up --build`
3. Open http://localhost:3000

The app starts without a `.env` file. Voice and the six-symptom buttons work offline-style with local rules. **Photo analysis needs an API key** (see below).

## No secret keys needed
Clone, `npm install`, `npm run dev` (or `docker compose up --build`) and everything works with **no keys**: splash screen, voice language picker, voice/text advice, and photo check. Without a key, a photo gets a **basic on-device colour check** (yellow / brown / mostly green) that is clearly announced as rough. Adding a key below upgrades it to real AI analysis. `.env` is git-ignored; never commit keys.

## Photo analysis (crop condition from a picture)
1. *(Optional)* Copy `.env.example` to `.env` and put your key in `ANTHROPIC_API_KEY` (from https://console.anthropic.com).
2. Restart (`docker compose up --build` or `npm run dev`).
3. In the app, tap **📷 Send crop photo**. The photo is shrunk in the browser, sent to `POST /api/analyze` (defined in `vite.config.js`), checked by Claude's vision model, and the answer is **spoken and shown in the farmer's language**. If it looks like a problem, Farm Buddy then asks the yes/no "is it spreading?" question.

The key never reaches the browser. The prompt forbids pesticide names and doses and tells the model to say when it is unsure. Change the model with `ANTHROPIC_MODEL`. Note: `vite dev`/`vite preview` serve the API; for production hosting, move the handler to a real backend.

## Run locally
- Install Node.js 20+
- `npm install`
- `npm run dev -- --host 0.0.0.0`
- Open the URL shown by Vite (usually port 5173).

## How a farmer uses it (voice-first)
1. Tap their language (big buttons, each in its own script).
2. Farm Buddy **speaks a welcome in that language** and **starts listening by itself**. A short beep means "speak now".
3. The farmer describes the problem. Farm Buddy **answers out loud in the same language**, then asks "is it spreading?" and listens for **yes / no** (in their language, or by tapping the big ✔ / ✖ buttons).
4. To ask again: tap the one big button. Tapping it while Farm Buddy talks stops it.

No typing and no reading are needed. If the microphone fails, the picture buttons (🍂 🟤 🐛 🌀 🥀 ⚪) give the same spoken advice. Typing and photo preview stay in the chat box for a helper.

## Important: microphone needs HTTPS
Browsers only allow the microphone on `https://` pages or `localhost`. Opening `http://192.168.x.x:3000` from a phone will **not** allow voice input. For phone testing, deploy behind HTTPS (e.g. Cloudflare Tunnel, ngrok, or any HTTPS host). The first time, the browser shows an "Allow microphone" prompt that someone must accept.

## Voice support
- **Listening:** browser Web Speech Recognition. Works in Chrome / Edge (Android and desktop). Not available in Firefox; iOS Safari support is limited. Needs internet.
- **Speaking:** browser Speech Synthesis. Hindi, Marathi, Kannada, Tamil, Telugu, Malayalam and Indian English voices are normally on Android. If a phone lacks a voice, the app shows a message in that language telling the user to install it under Settings → Text-to-speech.

## Where things live
- `src/main.jsx`: the app (your layout, plus the voice conversation flow: listen → answer → ask → listen for yes/no).
- `src/i18n.js`: every spoken sentence and the advice for each problem in all 7 languages, plus the keywords that trigger them. **Add or correct translations here.**
- `src/useVoice.js`: listening, speaking, beep.
- `src/style.css`: all styles. Colors are CSS variables at the top (`--forest`, `--leaf`, `--hat`, `--roof`) taken from the logo.
- `public/`: brand images (`banner.*`, `logo-icon.png`, favicons, `manifest.webmanifest`). **Images must live here** and be referenced with an absolute path such as `/banner.png`. Vite does not serve images placed anywhere else (for example next to `main.jsx`) unless they are imported in code.

## Limitations
This is a hackathon prototype, not a diagnostic tool. The local rule engine (voice/text) covers only six common symptoms. Photo analysis is AI-generated and can be wrong, especially for blurry photos or look-alike diseases. Neither recommends pesticide names or doses. The translations were drafted by an AI and **must be reviewed by native speakers** before real farmer use. Confirm serious problems with an agricultural expert (Kisan Call Centre: 1800 180 1551).
