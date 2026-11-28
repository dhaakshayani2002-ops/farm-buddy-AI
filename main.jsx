import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TOPICS, ui, matchTopic, parseYesNo } from './i18n.js';
import { useVoice, beep } from './useVoice.js';
import { prepareImage, localColourCheck } from './photo.js';
import Splash from './Splash.jsx';
import LanguagePicker from './LanguagePicker.jsx';
import './style.css';

const LANGS = [
  {label:'English', code:'en-IN', short:'EN'}, {label:'हिन्दी', code:'hi-IN', short:'हि'},
  {label:'मराठी', code:'mr-IN', short:'म'}, {label:'ಕನ್ನಡ', code:'kn-IN', short:'ಕ'},
  {label:'தமிழ்', code:'ta-IN', short:'த'}, {label:'తెలుగు', code:'te-IN', short:'త'},
  {label:'മലയാളം', code:'ml-IN', short:'മ'}
];
const COPY = {
 'en-IN': {welcome:'Hello! I am Farm Buddy. Tell me what is happening with your crop.',hint:'Try: “My tomato leaves are turning yellow.”',placeholder:'You can type here if voice is unavailable…',listen:'Tap to speak',stop:'Stop listening',analyze:'Ask Farm Buddy',photo:'Add a crop photo',clear:'Clear conversation',intro:'What is troubling your crop today?',disclaimer:'Demo guidance only — not a confirmed diagnosis. Consult your local agricultural expert before treatment.',retry:'I did not catch that clearly. Please try again, or type a short description.',thanks:'Did this advice help? Tell me more about the symptoms if you need to.'},
 'hi-IN': {welcome:'नमस्ते! मैं फार्म बडी हूँ। अपनी फसल की समस्या बताइए।',hint:'उदाहरण: टमाटर के पत्ते पीले हो रहे हैं।',placeholder:'आवाज़ उपलब्ध न हो तो यहाँ लिखें…',listen:'बोलने के लिए दबाएँ',stop:'सुनना बंद करें',analyze:'फार्म बडी से पूछें',photo:'फसल की फोटो जोड़ें',clear:'बातचीत साफ करें',intro:'आज आपकी फसल में क्या समस्या है?',disclaimer:'यह केवल डेमो सलाह है, पक्का निदान नहीं। उपचार से पहले कृषि विशेषज्ञ से सलाह लें।',retry:'बात स्पष्ट नहीं हुई। फिर बोलें या लिखें।',thanks:'क्या सलाह उपयोगी रही? और लक्षण बताएं।'},
 'mr-IN': {welcome:'नमस्कार! मी फार्म बडी आहे. पिकाची समस्या सांगा.',hint:'उदाहरण: टोमॅटोची पाने पिवळी होत आहेत.',placeholder:'आवाज उपलब्ध नसेल तर येथे लिहा…',listen:'बोलण्यासाठी टॅप करा',stop:'ऐकणे थांबवा',analyze:'फार्म बडीला विचारा',photo:'पिकाचा फोटो जोडा',clear:'संभाषण साफ करा',intro:'आज तुमच्या पिकाला काय झाले आहे?',disclaimer:'ही डेमो माहिती आहे, निश्चित निदान नाही. उपचारापूर्वी कृषी तज्ज्ञांचा सल्ला घ्या.',retry:'समजले नाही. पुन्हा बोला किंवा लिहा.',thanks:'ही माहिती उपयोगी ठरली का? आणखी लक्षणे सांगा.'},
 'kn-IN': {welcome:'ನಮಸ್ಕಾರ! ನಾನು ಫಾರ್ಮ್ ಬಡ್ಡಿ. ನಿಮ್ಮ ಬೆಳೆ ಸಮಸ್ಯೆಯನ್ನು ಹೇಳಿ.',hint:'ಉದಾಹರಣೆ: ಟೊಮೇಟೊ ಎಲೆಗಳು ಹಳದಿಯಾಗುತ್ತಿವೆ.',placeholder:'ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲದಿದ್ದರೆ ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ…',listen:'ಮಾತನಾಡಲು ಒತ್ತಿರಿ',stop:'ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸಿ',analyze:'ಫಾರ್ಮ್ ಬಡ್ಡಿಯನ್ನು ಕೇಳಿ',photo:'ಬೆಳೆ ಫೋಟೋ ಸೇರಿಸಿ',clear:'ಸಂಭಾಷಣೆ ತೆರವು',intro:'ಇಂದು ನಿಮ್ಮ ಬೆಳೆಗೆ ಏನು ಸಮಸ್ಯೆ?',disclaimer:'ಇದು ಡೆಮೊ ಸಲಹೆ, ದೃಢ ರೋಗನಿರ್ಣಯವಲ್ಲ. ಚಿಕಿತ್ಸೆ ಮೊದಲು ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.',retry:'ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',thanks:'ಈ ಸಲಹೆ ಸಹಾಯವಾಯಿತೇ? ಹೆಚ್ಚಿನ ಲಕ್ಷಣಗಳನ್ನು ತಿಳಿಸಿ.'},
 'ta-IN': {welcome:'வணக்கம்! நான் Farm Buddy. பயிர் பிரச்சினையைச் சொல்லுங்கள்.',hint:'உதாரணம்: தக்காளி இலைகள் மஞ்சளாகின்றன.',placeholder:'குரல் கிடைக்காவிட்டால் இங்கே தட்டச்சு செய்யவும்…',listen:'பேச தட்டவும்',stop:'கேட்பதை நிறுத்து',analyze:'Farm Buddy-யிடம் கேளுங்கள்',photo:'பயிர் படத்தைச் சேர்க்கவும்',clear:'உரையாடலை அழிக்கவும்',intro:'இன்று உங்கள் பயிரில் என்ன பிரச்சினை?',disclaimer:'இது மாதிரி ஆலோசனை மட்டுமே; உறுதியான நோயறிதல் அல்ல. சிகிச்சைக்கு முன் வேளாண் நிபுணரை அணுகவும்.',retry:'தெளிவாக இல்லை. மீண்டும் பேசவும் அல்லது தட்டச்சு செய்யவும்.',thanks:'இந்த ஆலோசனை உதவியதா? மேலும் அறிகுறிகளைப் பகிரவும்.'},
 'te-IN': {welcome:'నమస్కారం! నేను Farm Buddy. పంట సమస్య చెప్పండి.',hint:'ఉదాహరణ: టమాటా ఆకులు పసుపు రంగులోకి మారుతున్నాయి.',placeholder:'వాయిస్ అందుబాటులో లేకుంటే ఇక్కడ టైప్ చేయండి…',listen:'మాట్లాడేందుకు నొక్కండి',stop:'వినడం ఆపండి',analyze:'Farm Buddyని అడగండి',photo:'పంట ఫోటో జోడించండి',clear:'సంభాషణను తొలగించండి',intro:'ఈ రోజు మీ పంటకు ఏమైంది?',disclaimer:'ఇది డెమో సలహా మాత్రమే, నిర్ధారిత రోగ నిర్ధారణ కాదు. చికిత్సకు ముందు వ్యవసాయ నిపుణుడిని సంప్రదించండి.',retry:'సరిగ్గా అర్థం కాలేదు. మళ్లీ చెప్పండి లేదా టైప్ చేయండి.',thanks:'ఈ సలహా ఉపయోగపడిందా? మరిన్ని లక్షణాలు చెప్పండి.'},
 'ml-IN': {welcome:'നമസ്കാരം! ഞാൻ Farm Buddy. വിളയുടെ പ്രശ്നം പറയൂ.',hint:'ഉദാഹരണം: തക്കാളിയുടെ ഇലകൾ മഞ്ഞയാകുന്നു.',placeholder:'ശബ്ദം ലഭ്യമല്ലെങ്കിൽ ഇവിടെ ടൈപ്പ് ചെയ്യുക…',listen:'സംസാരിക്കാൻ അമർത്തുക',stop:'കേൾക്കുന്നത് നിർത്തുക',analyze:'Farm Buddyയോട് ചോദിക്കുക',photo:'വിളയുടെ ഫോട്ടോ ചേർക്കുക',clear:'സംഭാഷണം മായ്ക്കുക',intro:'ഇന്ന് നിങ്ങളുടെ വിളയ്ക്ക് എന്താണ് പ്രശ്നം?',disclaimer:'ഇത് ഡെമോ നിർദ്ദേശം മാത്രമാണ്, സ്ഥിരീകരിച്ച രോഗനിർണയമല്ല. ചികിത്സയ്ക്ക് മുമ്പ് കൃഷി വിദഗ്ധനെ സമീപിക്കുക.',retry:'വ്യക്തമായി മനസ്സിലായില്ല. വീണ്ടും പറയുകയോ ടൈപ്പ് ചെയ്യുകയോ ചെയ്യൂ.',thanks:'ഈ നിർദ്ദേശം സഹായിച്ചോ? കൂടുതൽ ലക്ഷണങ്ങൾ പറയൂ.'}
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MicIcon = <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4Zm6-4a1 1 0 1 1 2 0 8 8 0 0 1-7 7.94V21h3a1 1 0 1 1 0 2H8a1 1 0 1 1 0-2h3v-2.06A8 8 0 0 1 4 11a1 1 0 1 1 2 0 6 6 0 0 0 12 0Z"/></svg>;
const StopIcon = <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3"/></svg>;
const CheckIcon = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6"/></svg>;
const CrossIcon = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>;

function App() {
  const [stage, setStage] = useState('splash'); // splash -> language -> app
  const [lang, setLang] = useState(() => { try { return localStorage.getItem('fb-lang') || 'en-IN'; } catch { return 'en-IN'; } });
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [phase, setPhase] = useState('idle'); // idle | listening | speaking
  const [heard, setHeard] = useState('');
  const [asking, setAsking] = useState(false);
  const [notice, setNotice] = useState('');
  const [photo, setPhoto] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  const voice = useVoice();
  const run = useRef(0);        // bump to cancel the conversation in progress
  const ynTap = useRef(null);   // lets the big Yes / No buttons answer the question
  const greeted = useRef(false);
  const fileRef = useRef(null);
  const bottomRef = useRef(null);
  const t = COPY[lang];
  const k = lang.slice(0, 2);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => () => voice.stop(), [voice]);

  const add = (m) => setMessages((x) => [...x, m]);

  const cancel = () => {
    run.current++;
    ynTap.current = null;
    setAsking(false);
    setHeard('');
    voice.stop();
    setPhase('idle');
  };

  // shows a Farm Buddy bubble AND speaks it in the chosen language
  const say = async (code, text, speech = text) => {
    add({ role: 'assistant', text, speech });
    setPhase('speaking');
    await voice.speak(speech, code);
  };

  // string = what was said, null = heard nothing, undefined = cancelled / mic problem
  const hear = async (id, code) => {
    setPhase('listening');
    setHeard('');
    beep();
    await sleep(250); // let the beep end so the mic does not hear it
    if (id !== run.current) return undefined;
    try {
      const text = await voice.listen(code, { onInterim: setHeard });
      return id === run.current ? text : undefined;
    } catch {
      if (id !== run.current) return undefined;
      run.current++;
      const msg = ui.noMic[code.slice(0, 2)];
      setNotice(msg);
      setPhase('speaking');
      await voice.speak(msg, code);
      setPhase('idle');
      return undefined;
    }
  };

  const finish = (id) => { if (id === run.current) { setPhase('idle'); setHeard(''); } };

  const adviseOn = async (id, code, topic) => {
    const kk = code.slice(0, 2);
    await say(code, topic.say[kk] + '\n\n' + COPY[code].disclaimer, topic.say[kk]);
    if (id !== run.current) return;
    await say(code, ui.spreadQ[kk]);
    if (id !== run.current) return;
    for (let tries = 0; tries < 2; tries++) {
      setAsking(true);
      const answer = await Promise.race([
        hear(id, code).then((x) => (x === undefined ? undefined : parseYesNo(x))),
        new Promise((r) => { ynTap.current = r; }),
      ]);
      setAsking(false);
      ynTap.current = null;
      voice.abortListen();
      if (id !== run.current || answer === undefined) return;
      if (answer === 'yes') { await say(code, ui.yesAnswer[kk]); break; }
      if (answer === 'no') { await say(code, ui.noAnswer[kk]); break; }
      await say(code, tries === 0 ? ui.spreadQ[kk] : ui.notUnderstood[kk]);
      if (id !== run.current) return;
    }
    finish(id);
  };

  const respond = async (id, code, text, retry) => {
    const kk = code.slice(0, 2);
    add({ role: 'user', text, photo: photo?.url });
    setPhoto(null);
    setHeard('');
    const topic = matchTopic(text);
    if (!topic) {
      await say(code, ui.noMatch[kk]);
      if (id !== run.current) return;
      return retry < 1 ? turn(id, code, retry + 1) : finish(id);
    }
    await adviseOn(id, code, topic);
  };

  const turn = async (id, code, retry = 0) => {
    const text = await hear(id, code);
    if (text === undefined || id !== run.current) return;
    if (!text) {
      await say(code, ui.notUnderstood[code.slice(0, 2)]);
      if (id !== run.current) return;
      return retry < 1 ? turn(id, code, retry + 1) : finish(id);
    }
    return respond(id, code, text, retry);
  };

  const greetAndListen = (code) => {
    greeted.current = true;
    const kk = code.slice(0, 2);
    setNotice(
      !voice.canSpeak || !voice.hasVoiceFor(code) ? ui.noVoice[kk]
        : !voice.canListen ? ui.noMic[kk] : ''
    );
    const id = ++run.current;
    (async () => {
      await say(code, ui.welcome[kk]); // first call is inside the tap, so audio is allowed
      if (id !== run.current || !voice.canListen) return finish(id);
      await turn(id, code);
    })();
  };

  const pickLang = (code) => {
    cancel();
    try { localStorage.setItem('fb-lang', code); } catch { /* private mode */ }
    setLang(code);
    setMessages([]);
    greetAndListen(code);
  };

  const onMic = () => {
    if (phase !== 'idle') return cancel();
    if (!greeted.current) return greetAndListen(lang);
    if (!voice.canListen) {
      const msg = ui.noMic[k];
      setNotice(msg);
      voice.speak(msg, lang);
      return;
    }
    turn(++run.current, lang);
  };

  const onTopic = (topic) => {
    cancel();
    greeted.current = true;
    const id = ++run.current;
    add({ role: 'user', text: topic.label[k] });
    adviseOn(id, lang, topic);
  };

  const submit = (override) => {
    const q = (override ?? input).trim();
    if (!q) return;
    setInput('');
    cancel();
    greeted.current = true;
    respond(++run.current, lang, q, 1);
  };

  const replay = (text) => {
    cancel();
    const id = ++run.current;
    setPhase('speaking');
    voice.speak(text, lang).then(() => id === run.current && setPhase('idle'));
  };

  // Crop photo -> Claude vision (server /api/analyze) -> spoken advice in the chosen language
  const analyzePhoto = async (file, note = '') => {
    cancel();
    greeted.current = true;
    const id = ++run.current;
    const code = lang;
    let img;
    try { img = await prepareImage(file); } catch {
      await say(code, ui.photoFail[k]);
      return finish(id);
    }
    add({ role: 'user', text: note || '📷', photo: img.url });
    setAnalyzing(true);
    say(code, ui.analyzing[k]);   // speaks while the photo is being checked; the answer simply replaces it
    let result = null; let errCode = '';
    try {
      const r = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: img.base64, mediaType: img.mediaType, lang: code, note }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.advice) result = data; else errCode = data.error || 'failed';
    } catch { errCode = 'failed'; }
    setAnalyzing(false);
    if (id !== run.current) return;
    if (!result) {
      // No key / offline / API error -> keyless on-device colour check, clearly labelled as rough
      let local = null;
      try { local = await localColourCheck(img.url); } catch { /* fall through */ }
      if (!local) { await say(code, ui.photoFail[k]); return finish(id); }
      if (errCode === 'no_key') setNotice('AI photo analysis is off (no ANTHROPIC_API_KEY on the server). Using a basic colour check instead.');
      if (local.status === 'retake') { await say(code, ui.localRetake[k]); return finish(id); }
      await say(code, ui.localNote[k]);
      if (id !== run.current) return;
      if (local.status === 'healthy') { await say(code, ui.localHealthy[k]); return finish(id); }
      return adviseOn(id, code, TOPICS.find((t) => t.id === local.topic));
    }
    if (result.status === 'problem') {
      await adviseOn(id, code, { say: { [k]: result.advice } }); // advice + "is it spreading?" yes/no
    } else {
      await say(code, result.advice);
      finish(id);
    }
  };

  const onPhoto = (e) => {
    const f = e.target.files?.[0];
    e.target.value = ''; // allows picking the same photo again
    if (!f || !f.type.startsWith('image/')) return;
    const note = input.trim();
    setInput('');
    analyzePhoto(f, note);
  };

  const clear = () => { cancel(); setMessages([]); setInput(''); setPhoto(null); setAnalyzing(false); };

  const status =
    analyzing ? ui.analyzing[k]
    : phase === 'listening' ? (heard || ui.listening[k])
    : phase === 'speaking' ? ui.tapToStop[k]
    : ui.tapToSpeak[k];

  if (stage === 'splash') return <Splash onDone={() => setStage('language')} />;
  if (stage === 'language') return <LanguagePicker onPick={(code) => { setStage('app'); pickLang(code); }} />;

  return (
    <div className="app-shell" lang={k}>
      <header className="topbar">
        <img className="brand-logo" src="/logo-icon.png" alt="" width="58" height="58" />
        <div className="brand-text">
          <strong><span className="farm">Farm</span> <span className="buddy">Buddy</span></strong>
          <small>Ask • Learn • Grow</small>
        </div>
      </header>

      <picture className="banner">
         <img src="/banner.png" alt="Farm Buddy, your AI farming assistant" width="1600" height="533" />
      </picture>

      <nav className="lang-strip" aria-label="Language">
        {LANGS.map((l) => (
          <button key={l.code} lang={l.code.slice(0, 2)} className={`lang-chip ${l.code === lang ? 'active' : ''}`} aria-pressed={l.code === lang} onClick={() => pickLang(l.code)}>{l.label}</button>
        ))}
      </nav>

      <main className="main">
        {notice && <p className="notice" role="alert">{notice}</p>}

        <section className="hero">
          <div className="hero-copy">
            <h1>{t.intro}</h1>
            <p className="hero-status" aria-live="polite">{status}</p>
            <button className="hero-photo" onClick={() => fileRef.current?.click()} disabled={analyzing}>📷 <span>{ui.photoBtn[k]}</span></button>
            {asking && (
              <div className="yn">
                <button className="yes" onClick={() => ynTap.current?.('yes')}>{CheckIcon}<span>{ui.yes[k]}</span></button>
                <button className="no" onClick={() => ynTap.current?.('no')}>{CrossIcon}<span>{ui.no[k]}</span></button>
              </div>
            )}
          </div>
          <button className="hero-mic" data-phase={phase} onClick={onMic} aria-label={status}>
            {phase === 'speaking' ? StopIcon : MicIcon}
          </button>
        </section>

        <section className="chat-card">
          <div className="chat-heading"><div><h2>Ask Farm Buddy</h2><p>{t.intro}</p></div><span className="online"><i></i> Demo mode</span></div>
          <div className="chat-body" aria-live="polite">
            {messages.length === 0 ? (
              <div className="welcome">
                <div className="welcome-icon">🌿</div>
                <h3>{t.welcome}</h3>
                <p>{t.hint}</p>
                <div className="quick-prompts">
                  {TOPICS.map((tp) => <button key={tp.id} onClick={() => onTopic(tp)}>{tp.emoji} {tp.label[k]}</button>)}
                </div>
              </div>
            ) : messages.map((m, i) => (
              <div className={`message ${m.role}`} key={i}>
                <div className="avatar">{m.role === 'user' ? '👨‍🌾' : <img src="/logo-icon.png" alt="" />}</div>
                <div className="bubble">
                  <span className="message-label">{m.role === 'user' ? 'You' : 'Farm Buddy'}</span>
                  <p>{m.text}</p>
                  {m.photo && <img className="inline-photo" src={m.photo} alt="Uploaded crop" />}
                  {m.role === 'assistant' && <button className="speak-btn" onClick={() => replay(m.speech)}>🔊 Listen to response</button>}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="composer">
            <div className="photo-preview">{photo && <div className="preview"><img src={photo.url} alt="Crop preview" /><span>{photo.name}</span><button onClick={() => setPhoto(null)} aria-label="Remove photo">×</button></div>}</div>
            <div className="input-row">
              <button className="photo-button" onClick={() => fileRef.current?.click()} title={t.photo}>📷</button>
              <input type="file" ref={fileRef} accept="image/*" onChange={onPhoto} hidden />
              <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }} placeholder={t.placeholder} rows="1" aria-label="Your crop question" />
              <button className="send-button" onClick={() => submit()} disabled={!input.trim()} title={t.analyze}>➤</button>
            </div>
          </div>
          <div className="chat-footer"><button onClick={clear}>↻ {t.clear}</button><span>Advice is illustrative and may be inaccurate.</span></div>
        </section>

        <section className="features">
          <div className="feature"><span>🗣️</span><div><strong>Speaks your language</strong><p>Hears and replies in 7 Indian languages</p></div></div>
          <div className="feature"><span>📷</span><div><strong>Show the symptoms</strong><p>Send a crop photo, Farm Buddy checks it</p></div></div>
          <div className="feature"><span>🧑‍🌾</span><div><strong>No typing needed</strong><p>Just tap once and talk</p></div></div>
        </section>
        <div className="safety">⚠️ <span><strong>Prototype safety note:</strong> Suggestions are demo responses, not expert-verified diagnoses. Photos are checked by AI, which can be wrong. Confirm pesticide, fertilizer and dosage advice with an agricultural expert. Free helpline: Kisan Call Centre 1800 180 1551.</span></div>
      </main>
      <footer>Smart Farming. Better Harvests.<br />Made with care for India's farming community. Farm Buddy prototype.</footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
