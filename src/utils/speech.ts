export interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

export interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  length: number;
}

export interface SpeechRecognitionEventLike {
  results: {
    0: SpeechRecognitionResultLike;
    length: number;
  };
}

export interface SpeechRecognitionErrorEventLike {
  error?: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function stopAllSpeech(): void {
  if (!isSpeechSynthesisSupported()) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors in restricted browser environments
  }
}

export function speakAnnouncement(text: string, enabled: boolean): void {
  if (!enabled || !isSpeechSynthesisSupported()) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Safely ignore if speech synthesis is blocked by browser autoplay/iframe policy
  }
}

export interface DictationCallbacks {
  onResult: (transcript: string) => void;
  onError: (friendlyMessage: string) => void;
  onEnd: () => void;
}

export function startNameDictation(
  callbacks: DictationCallbacks
): (() => void) | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onError(
      'Voice dictation is unavailable in this browser. Please type the patient name directly.'
    );
    callbacks.onEnd();
    return null;
  }

  try {
    const recognition = new Ctor();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    let finished = false;
    const finishOnce = () => {
      if (!finished) {
        finished = true;
        callbacks.onEnd();
      }
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      try {
        const transcript = event?.results?.[0]?.[0]?.transcript?.trim() ?? '';
        if (transcript.length > 0) {
          callbacks.onResult(transcript);
        } else {
          callbacks.onError('No speech was detected. Please try again or type the name.');
        }
      } catch {
        callbacks.onError('Could not read voice input. Please type the patient name.');
      }
      finishOnce();
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      const code = event?.error ?? 'unknown';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        callbacks.onError(
          'Microphone permission was denied or blocked in this frame. Please type the name manually.'
        );
      } else if (code === 'no-speech') {
        callbacks.onError('No speech detected. Tap Speak Name and speak clearly, or type the name.');
      } else if (code === 'audio-capture') {
        callbacks.onError('No microphone device found. Please type the patient name.');
      } else {
        callbacks.onError(
          'Voice recognition could not complete in this environment. Please type the name.'
        );
      }
      finishOnce();
    };

    recognition.onend = () => {
      finishOnce();
    };

    recognition.start();

    return () => {
      try {
        recognition.abort();
      } catch {
        // Ignore abort errors
      }
      finishOnce();
    };
  } catch {
    callbacks.onError(
      'Voice recognition is blocked in this browser context. Please type the patient name.'
    );
    callbacks.onEnd();
    return null;
  }
}
