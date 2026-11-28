import React, { useEffect, useState } from 'react';

// Greetings + language names in every supported script, scattered around the logo.
// x / y are % of the screen. The middle of the screen is left free for the logo.
const WORDS = [
  ['नमस्ते', 20, 8, 30, 0.0], ['English', 62, 6, 24, 0.2], ['தமிழ்', 86, 15, 28, 0.4],
  ['Hello', 40, 17, 22, 0.6], ['ಕನ್ನಡ', 15, 25, 28, 0.3], ['வணக்கம்', 80, 29, 24, 0.5],
  ['తెలుగు', 55, 25, 26, 0.7], ['हिन्दी', 14, 44, 30, 0.1], ['English', 87, 47, 22, 0.8],
  ['Hello', 12, 61, 20, 0.9], ['നമസ്കാരം', 85, 63, 22, 0.35], ['നമസ്കാരം', 22, 77, 26, 0.55],
  ['मराठी', 74, 76, 30, 0.15], ['नमस्कार', 48, 85, 24, 0.45], ['മലയാളം', 84, 88, 28, 0.65],
  ['ನಮಸ್ಕಾರ', 14, 91, 22, 0.25], ['నమస్కారం', 33, 93, 22, 0.75], ['தமிழ்', 62, 93, 20, 0.05],
  ['హిందీ', 30, 33, 16, 0.85], ['मराठी', 70, 36, 16, 0.95], ['ಕನ್ನಡ', 28, 66, 16, 0.5],
  ['తెలుగు', 72, 56, 16, 0.3],
];
const COLORS = ['#d6f2c4', '#f0a53a', '#8fdc4f', '#ffffff'];
const SHOW_MS = 4200;

export default function Splash({ onDone }) {
  const [leaving, setLeaving] = useState(false);

  const leave = () => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(onDone, 450);
  };

  useEffect(() => {
    const t = setTimeout(leave, SHOW_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`splash ${leaving ? 'out' : ''}`} onClick={leave} role="status" aria-label="Loading Farm Buddy">
      {WORDS.map(([text, x, y, size, delay], i) => (
        <span key={i} className="splash-word" style={{ left: `${x}%`, top: `${y}%` }}>
          <i style={{ fontSize: `${size}px`, color: COLORS[i % COLORS.length], animationDelay: `${delay}s, ${delay + 0.9}s` }}>{text}</i>
        </span>
      ))}

      <div className="splash-center">
        <div className="splash-logo">
          <img src="/logo-icon.png" alt="Farm Buddy" width="150" height="150" />
        </div>
        <h1><span className="farm">Farm</span> <span className="buddy">Buddy</span></h1>
        <div className="splash-bar"><b style={{ animationDuration: `${SHOW_MS}ms` }} /></div>
      </div>
    </div>
  );
}
