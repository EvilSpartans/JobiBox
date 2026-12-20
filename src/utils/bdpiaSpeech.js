/**
 * Lecture vocale BDPIA (MP3 API puis synthèse), voix Marcus / Louis comme jobissim-web.
 */

const FEMALE_VOICE_KEYWORDS = [
  "amélie",
  "hortense",
  "marie",
  "alice",
  "audrey",
  "virginie",
  "elsa",
  "emma",
  "julie",
  "sophie",
  "samantha",
];

let muted = false;
let speaking = false;
let snapshot = { muted, speaking };
let voices = [];
let louisVoiceUri = null;
let marcusVoiceUri = null;
let utter = null;
let audioEl = null;
let activeStop = null;
const listeners = new Set();

function emit() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* ignore */
    }
  });
}

function setSpeaking(value) {
  if (speaking === value) return;
  speaking = value;
  snapshot = { muted, speaking };
  emit();
}

export function subscribeBdpiaSpeech(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getBdpiaSpeechSnapshot() {
  return snapshot;
}

export function isBdpiaSpeechMuted() {
  return muted;
}

export function isBdpiaTtsSupported() {
  return typeof window !== "undefined" && !!window.speechSynthesis;
}

function refreshVoices() {
  if (!window.speechSynthesis) return;
  const fresh = window.speechSynthesis.getVoices();
  if (fresh.length > 0) voices = fresh;
}

if (typeof window !== "undefined" && window.speechSynthesis) {
  refreshVoices();
  window.speechSynthesis.addEventListener("voiceschanged", () => {
    refreshVoices();
    if (marcusVoiceUri && louisVoiceUri && marcusVoiceUri === louisVoiceUri) {
      marcusVoiceUri = null;
    }
  });
}

function pickVoice(voiceList, keywords) {
  for (const kw of keywords) {
    const found = voiceList.find((v) => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return null;
}

function dedupeByUri(list) {
  const seen = new Set();
  return list.filter((v) => {
    if (seen.has(v.voiceURI)) return false;
    seen.add(v.voiceURI);
    return true;
  });
}

function isFemaleVoiceName(name) {
  const n = name.toLowerCase();
  return FEMALE_VOICE_KEYWORDS.some((k) => n.includes(k));
}

function getMaleVoices() {
  const frVoices = dedupeByUri(voices.filter((v) => /^fr/i.test(v.lang)));
  const maleVoices = frVoices.filter((v) => !isFemaleVoiceName(v.name));
  return maleVoices.length > 0 ? maleVoices : frVoices;
}

function getLouisVoice(maleVoices) {
  const marcusDefault =
    pickVoice(maleVoices, ["thomas", "paul", "google français"]) ??
    maleVoices[0] ??
    null;

  const voicesWithoutMarcusDefault = marcusDefault
    ? maleVoices.filter((v) => v.voiceURI !== marcusDefault.voiceURI)
    : maleVoices.slice(1);

  return (
    pickVoice(voicesWithoutMarcusDefault, [
      "daniel",
      "jacques",
      "olivier",
      "microsoft",
      "google",
    ]) ??
    voicesWithoutMarcusDefault[0] ??
    marcusDefault
  );
}

function bindVoice(voiceUri) {
  if (!voiceUri || !window.speechSynthesis) return null;
  return window.speechSynthesis.getVoices().find((v) => v.voiceURI === voiceUri) ?? null;
}

function resolveLouisVoiceUri(maleVoices) {
  if (louisVoiceUri && bindVoice(louisVoiceUri)) return louisVoiceUri;
  louisVoiceUri = null;
  const voice = getLouisVoice(maleVoices);
  if (voice) louisVoiceUri = voice.voiceURI;
  return louisVoiceUri;
}

function resolveMarcusVoiceUri(maleVoices, louisUri) {
  if (marcusVoiceUri && marcusVoiceUri !== louisUri && bindVoice(marcusVoiceUri)) {
    return marcusVoiceUri;
  }
  marcusVoiceUri = null;
  const candidates = maleVoices.filter((v) => v.voiceURI !== louisUri);
  if (candidates.length === 0) return null;
  const picked =
    pickVoice(candidates, [
      "thomas",
      "paul",
      "nicolas",
      "jacques",
      "olivier",
      "daniel",
      "microsoft",
      "google",
    ]) ?? candidates[0];
  if (picked && picked.voiceURI !== louisUri) {
    marcusVoiceUri = picked.voiceURI;
  }
  return marcusVoiceUri;
}

function cancelTtsOnly() {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* ignore */
  }
  utter = null;
}

export function cancelBdpiaSpeech() {
  cancelTtsOnly();
  setSpeaking(false);
}

function stopAudioOnly() {
  if (audioEl) {
    audioEl.onplay = null;
    audioEl.onended = null;
    audioEl.onerror = null;
    try {
      audioEl.pause();
      audioEl.currentTime = 0;
    } catch {
      /* ignore */
    }
    audioEl = null;
  }
}

export function stopBdpiaMascotPlayback() {
  if (activeStop) {
    try {
      activeStop();
    } catch {
      /* ignore */
    }
    activeStop = null;
  }
  stopAudioOnly();
  cancelBdpiaSpeech();
}

export function toggleBdpiaSpeechMute() {
  muted = !muted;
  if (muted) stopBdpiaMascotPlayback();
  snapshot = { muted, speaking };
  emit();
  return muted;
}

function speakBdpia(text, mascot = "marcus", voiceRetry = 0) {
  if (!isBdpiaTtsSupported() || !text || muted) {
    return () => {};
  }

  cancelTtsOnly();
  refreshVoices();

  const maleVoices = getMaleVoices();
  if (maleVoices.length === 0 && voiceRetry < 3) {
    const timer = setTimeout(() => {
      if (!muted) activeStop = speakBdpia(text, mascot, voiceRetry + 1);
    }, 150);
    return () => clearTimeout(timer);
  }

  utter = new SpeechSynthesisUtterance(text);
  const louisUri = resolveLouisVoiceUri(maleVoices);
  const marcusUri = resolveMarcusVoiceUri(maleVoices, louisUri ?? "");
  const voiceUri = mascot === "marcus" ? marcusUri : louisUri;
  const voice = bindVoice(voiceUri);

  if (voice) {
    utter.voice = voice;
    utter.lang = voice.lang || "fr-FR";
  } else {
    utter.lang = "fr-FR";
  }

  utter.rate = 1.03;
  utter.pitch = mascot === "marcus" ? 1.15 : 0.72;

  utter.onstart = () => setSpeaking(true);
  utter.onend = () => setSpeaking(false);
  utter.onerror = (e) => {
    if (e.error !== "interrupted") {
      /* optional warn */
    }
    setSpeaking(false);
  };

  if (window.speechSynthesis.paused) {
    try {
      window.speechSynthesis.resume();
    } catch {
      /* ignore */
    }
  }

  const currentUtter = utter;
  const selectedUri = voiceUri;
  const startTimer = setTimeout(() => {
    if (!utter || muted) return;
    const rebound = bindVoice(selectedUri);
    if (rebound && currentUtter) {
      currentUtter.voice = rebound;
      currentUtter.lang = rebound.lang || "fr-FR";
    }
    try {
      window.speechSynthesis.speak(currentUtter);
    } catch {
      setSpeaking(false);
    }
  }, 80);

  const stop = () => {
    clearTimeout(startTimer);
    cancelTtsOnly();
    setSpeaking(false);
  };

  return stop;
}

function fallbackToTts(text, mascot) {
  stopAudioOnly();
  if (muted || !text?.trim()) {
    setSpeaking(false);
    return;
  }
  activeStop = speakBdpia(text.trim(), mascot);
}

/** Texte + URL audio pour la mascotte (aligné web, avec repli TTS sur l’énoncé question). */
export function getBdpiaMascotPrompt(session, screen, t) {
  if (!screen) return { text: "", audioUrl: null };

  const moduleConsigne = session?.module?.consigne;

  if (screen.type === "category_intro") {
    return {
      audioUrl: session?.module?.audioUrl ?? null,
      text: moduleConsigne || screen.title || "",
    };
  }

  if (screen.type === "louis_prelim") {
    return {
      audioUrl: session?.module?.audioUrl ?? null,
      text:
        moduleConsigne ||
        t("bdpia.question.louisJobRequired", {
          defaultValue: "Indique le métier dont tu veux tester la compatibilité.",
        }),
    };
  }

  const audioUrl =
    session?.screenAudioUrl ??
    (typeof screen?.audioUrl === "string" ? screen.audioUrl : null);

  return { text: "", audioUrl };
}

/** Joue l’audio API ou la synthèse ; arrêt via stopBdpiaMascotPlayback(). */
export function playBdpiaMascotPrompt({ text, audioUrl, mascot }) {
  stopBdpiaMascotPlayback();
  if (muted) return;

  const trimmed = typeof audioUrl === "string" ? audioUrl.trim() : "";
  if (trimmed) {
    const currentAudio = new Audio(trimmed);
    audioEl = currentAudio;
    currentAudio.onplay = () => {
      if (audioEl !== currentAudio || muted) return;
      setSpeaking(true);
    };
    currentAudio.onended = () => {
      if (audioEl !== currentAudio || muted) return;
      stopAudioOnly();
      setSpeaking(false);
    };
    currentAudio.onerror = () => {
      if (audioEl !== currentAudio || muted) return;
      if (text?.trim()) fallbackToTts(text, mascot);
      else setSpeaking(false);
    };
    void currentAudio.play().catch(() => {
      if (audioEl !== currentAudio || muted) return;
      if (text?.trim()) fallbackToTts(text, mascot);
      else setSpeaking(false);
    });
    activeStop = () => {
      stopAudioOnly();
      cancelBdpiaSpeech();
    };
    return;
  }

  if (text?.trim()) {
    activeStop = speakBdpia(text.trim(), mascot);
  }
}