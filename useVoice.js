import { useEffect, useMemo, useRef, useState } from "react";

const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
const synth = typeof window !== "undefined" ? window.speechSynthesis : null;

const norm = (v) => v.lang.replace("_", "-").toLowerCase();

function findVoice(bcp) {
  const voices = synth?.getVoices?.() || [];
  const want = bcp.toLowerCase();
  const prim = want.split("-")[0];
  return voices.find((v) => norm(v) === want) || voices.find((v) => norm(v).split("-")[0] === prim) || null;
}

// A short tick so the farmer knows the phone has started listening.
export function beep(freq = 880, ms = 120) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => { osc.stop(); ctx.close(); }, ms);
  } catch { /* audio not available, ignore */ }
}

export function useVoice() {
  const recRef = useRef(null);
  const [, setVoicesReady] = useState(false);

  useEffect(() => {
    if (!synth) return;
    const on = () => setVoicesReady(true);
    if (synth.getVoices().length) on();
    synth.addEventListener?.("voiceschanged", on);
    return () => synth.removeEventListener?.("voiceschanged", on);
  }, []);

  return useMemo(() => ({
    canListen: !!SR,
    canSpeak: !!synth,

    // false only when voices have loaded and none match the language
    hasVoiceFor(bcp) {
      if (!synth) return false;
      if (!synth.getVoices().length) return true;
      return !!findVoice(bcp);
    },

    // Speaks in sentence chunks (very long single utterances silently stop in some Chrome versions).
    // All chunks are queued at once so the engine can start the next one straight away,
    // instead of waiting for each "end" event (that wait caused pauses and a laggy feel).
    // Resolves "ok" when everything has been spoken, otherwise the error name (e.g. "not-allowed").
    speak(text, bcp) {
      return new Promise((resolve) => {
        if (!synth) return resolve("unsupported");
        // Only reset the engine if something is actually playing/queued; an unnecessary
        // cancel() makes the next utterance start noticeably later.
        if (synth.speaking || synth.pending) synth.cancel();
        const parts = text.split(/(?<=[.।!?])\s+/).map((p) => p.trim()).filter(Boolean);
        if (!parts.length) return resolve("ok");
        const voice = findVoice(bcp);
        let remaining = parts.length;
        let settled = false;
        const settle = (v) => { if (!settled) { settled = true; resolve(v); } };
        for (const part of parts) {
          const u = new SpeechSynthesisUtterance(part);
          u.lang = bcp;
          if (voice) u.voice = voice;
          u.rate = 0.9;
          u.onend = () => { if (--remaining === 0) settle("ok"); };
          u.onerror = (e) => settle(e?.error || "error"); // "not-allowed" = browser blocked autoplay
          synth.speak(u);
        }
      });
    },

    // Resolves with text, or null if nothing was heard. Rejects with Error(code) on mic problems.
    listen(bcp, { onInterim, timeoutMs = 9000 } = {}) {
      return new Promise((resolve, reject) => {
        if (!SR) return reject(new Error("unsupported"));
        const rec = new SR();
        recRef.current = rec;
        rec.lang = bcp;
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 1;
        let finalText = "";
        let done = false;
        let timer;
        const finish = (value, err) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          recRef.current = null;
          err ? reject(err) : resolve(value);
        };
        rec.onresult = (e) => {
          let interim = "";
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const r = e.results[i];
            if (r.isFinal) finalText += r[0].transcript;
            else interim += r[0].transcript;
          }
          onInterim?.(finalText + interim);
        };
        rec.onerror = (e) => {
          if (e.error === "no-speech" || e.error === "aborted") finish(finalText.trim() || null);
          else finish(null, new Error(e.error));
        };
        rec.onend = () => finish(finalText.trim() || null);
        timer = setTimeout(() => { try { rec.stop(); } catch { /* already stopped */ } }, timeoutMs);
        try { rec.start(); } catch (err) { finish(null, err); }
      });
    },

    abortListen() {
      try { recRef.current?.abort(); } catch { /* ignore */ }
    },

    stop() {
      synth?.cancel();
      try { recRef.current?.abort(); } catch { /* ignore */ }
    },
  }), []);
}
