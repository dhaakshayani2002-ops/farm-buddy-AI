import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useVoice } from './useVoice.js';

// Order = the order in which the voice calls them out. Hindi first (Namaste).
// `say` is spoken in that language; `hint` is the same sentence shown on the button.
export const PICKER_LANGS = [
  { code: 'hi-IN', native: 'हिन्दी',  english: 'Hindi',     say: 'नमस्ते! हिंदी के लिए इस बटन को दबाइए।',            hint: 'हिंदी के लिए दबाइए' },
  { code: 'en-IN', native: 'English', english: 'English',   say: 'Hello! For English, press this button.',            hint: 'For English, press here' },
  { code: 'mr-IN', native: 'मराठी',   english: 'Marathi',   say: 'नमस्कार! मराठीसाठी हे बटण दाबा.',                    hint: 'मराठीसाठी दाबा' },
  { code: 'kn-IN', native: 'ಕನ್ನಡ',    english: 'Kannada',   say: 'ನಮಸ್ಕಾರ! ಕನ್ನಡಕ್ಕಾಗಿ ಈ ಬಟನ್ ಒತ್ತಿ.',                hint: 'ಕನ್ನಡಕ್ಕಾಗಿ ಒತ್ತಿ' },
  { code: 'ta-IN', native: 'தமிழ்',    english: 'Tamil',     say: 'வணக்கம்! தமிழுக்கு இந்தப் பொத்தானை அழுத்தவும்.',     hint: 'தமிழுக்கு அழுத்தவும்' },
  { code: 'te-IN', native: 'తెలుగు',   english: 'Telugu',    say: 'నమస్కారం! తెలుగు కోసం ఈ బటన్ నొక్కండి.',             hint: 'తెలుగు కోసం నొక్కండి' },
  { code: 'ml-IN', native: 'മലയാളം',  english: 'Malayalam', say: 'നമസ്കാരം! മലയാളത്തിന് ഈ ബട്ടൺ അമർത്തുക.',          hint: 'മലയാളത്തിന് അമർത്തുക' },
];

const ROUNDS = 2;        // how many times the voice goes through all languages
const SILENT_MS = 2400;  // highlight time for a language when no voice is installed
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const Speaker = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M3 10v4a1 1 0 0 0 1 1h3l4.3 3.6A1 1 0 0 0 13 17.8V6.2a1 1 0 0 0-1.7-.8L7 9H4a1 1 0 0 0-1 1Z" />
    <path d="M16.2 8.3a1 1 0 0 1 1.4.1 5 5 0 0 1 0 7.2 1 1 0 1 1-1.4-1.4 3 3 0 0 0 0-4.4 1 1 0 0 1 0-1.5Z" />
    <path d="M18.9 5.6a1 1 0 0 1 1.4 0 9 9 0 0 1 0 12.8 1 1 0 1 1-1.4-1.4 7 7 0 0 0 0-10 1 1 0 0 1 0-1.4Z" />
  </svg>
);

export default function LanguagePicker({ onPick }) {
  const voice = useVoice();
  const run = useRef(0); // bump to cancel the voice tour
  const [active, setActive] = useState(null);
  const [blocked, setBlocked] = useState(false); // browser refused to talk before a tap

  const tour = useCallback(async () => {
    const id = ++run.current;
    setBlocked(false);
    for (let round = 0; round < ROUNDS; round++) {
      for (const l of PICKER_LANGS) {
        if (id !== run.current) return;
        setActive(l.code);
        const result = await voice.speak(l.say, l.code);
        if (id !== run.current) return;
        if (result === 'not-allowed') { setActive(null); setBlocked(true); return; }
        if (result !== 'ok') await sleep(SILENT_MS); // no voice: still show the highlight
        await sleep(450);
      }
      await sleep(1200);
    }
    if (id === run.current) setActive(null);
  }, [voice]);

  useEffect(() => {
    tour();
    // Only cancel the tour here. Do NOT call voice.stop(): the app starts its welcome
    // message at the same moment this screen unmounts and that would silence it.
    return () => { run.current++; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (code) => {
    run.current++;      // stop the tour loop
    setActive(code);
    onPick(code);       // runs inside the tap, so the browser allows audio
  };

  return (
    <div className="picker">
      <header className="picker-head">
        <img src="/logo-icon.png" alt="" width="64" height="64" />
        <h1>भाषा चुनें <span>•</span> Choose language</h1>
        <p>ಭಾಷೆ <span>•</span> மொழி <span>•</span> భాష <span>•</span> ഭാഷ</p>
      </header>

      {blocked && (
        <button className="picker-hear" onClick={tour}>
          {Speaker}
          <span>दबाइए और सुनिए <small>Tap to hear</small></span>
        </button>
      )}

      <div className="picker-grid" role="group" aria-label="Language">
        {PICKER_LANGS.map((l) => (
          <button
            key={l.code}
            lang={l.code.slice(0, 2)}
            className={`picker-btn ${active === l.code ? 'speaking' : ''}`}
            onClick={() => choose(l.code)}
            aria-label={`${l.english}. ${l.hint}`}
          >
            <span className="picker-icon">
              {active === l.code
                ? <span className="wave" aria-hidden="true"><i /><i /><i /><i /></span>
                : Speaker}
            </span>
            <span className="picker-text">
              <strong>{l.native}</strong>
              <small>{l.hint}</small>
            </span>
          </button>
        ))}
      </div>

      {!blocked && (
        <button className="picker-replay" onClick={tour}>{Speaker}<span>फिर से सुनें / Hear again</span></button>
      )}
    </div>
  );
}
