import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Mic, Send, ShieldCheck, Sparkles, Volume2, VolumeX, Wifi, WifiOff } from 'lucide-react';
import type { ChatMessage, TwinMood } from '../types';
import { askBruceWithFallback, makeId } from '../lib/chat';
import { INITIAL_MESSAGE, SUGGESTED_PROMPTS } from '../lib/persona';

interface ChatProps {
  setMood: (mood: TwinMood) => void;
}

interface RecognitionResultLike {
  readonly transcript: string;
}

interface RecognitionEventLike {
  readonly results: ArrayLike<ArrayLike<RecognitionResultLike>>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognition(): SpeechRecognitionCtor | null {
  const scoped = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return scoped.SpeechRecognition ?? scoped.webkitSpeechRecognition ?? null;
}

function cleanForSpeech(text: string): string {
  return text.replace(/[`*_#>]/g, '').replace(/\[(.*?)\]\((.*?)\)/g, '$1').replace(/\s+/g, ' ').trim();
}

function selectVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find((voice) => /guy|david|ryan|eric|christopher|male/i.test(voice.name) && voice.lang.startsWith('en'));
  return preferred ?? voices.find((voice) => voice.lang === 'en-US') ?? voices.find((voice) => voice.lang.startsWith('en')) ?? null;
}

export function Chat({ setMood }: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'welcome', role: 'assistant', content: INITIAL_MESSAGE }
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [listening, setListening] = useState(false);
  const [lastOffline, setLastOffline] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const recognitionSupported = typeof window !== 'undefined' && getSpeechRecognition() !== null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, busy]);

  useEffect(() => {
    if (!speechSupported) return;
    window.speechSynthesis.getVoices();
  }, [speechSupported]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      recognitionRef.current?.stop();
      if (speechSupported) window.speechSynthesis.cancel();
    };
  }, [speechSupported]);

  const speak = (text: string) => {
    if (!voiceOn || !speechSupported) {
      setMood('ready');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanForSpeech(text));
    const voice = selectVoice();
    if (voice) utterance.voice = voice;
    utterance.rate = 0.92;
    utterance.pitch = 0.82;
    utterance.volume = 0.95;
    utterance.onstart = () => setMood('speaking');
    utterance.onend = () => setMood('ready');
    utterance.onerror = () => setMood('ready');
    window.speechSynthesis.speak(utterance);
  };

  const submit = async (rawValue?: string) => {
    const value = (rawValue ?? input).trim();
    if (!value || busy) return;

    if (speechSupported) window.speechSynthesis.cancel();
    recognitionRef.current?.stop();
    setListening(false);

    const userMessage: ChatMessage = { id: makeId(), role: 'user', content: value };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setBusy(true);
    setMood('thinking');

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await askBruceWithFallback(nextMessages, controller.signal);
      const assistantMessage: ChatMessage = {
        id: makeId(),
        role: 'assistant',
        content: result.text,
        offline: result.offline
      };
      setLastOffline(result.offline);
      setMessages((current) => [...current, assistantMessage]);
      speak(result.text);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setMessages((current) => [
          ...current,
          {
            id: makeId(),
            role: 'assistant',
            content: 'I hit a connection problem. Try again in a moment.',
            offline: true
          }
        ]);
      }
      setMood('ready');
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  };

  const toggleVoice = () => {
    if (voiceOn && speechSupported) {
      window.speechSynthesis.cancel();
      setMood('ready');
    }
    setVoiceOn((current) => !current);
  };

  const toggleListening = () => {
    const Recognition = getSpeechRecognition();
    if (!Recognition || busy) return;

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      setMood('ready');
      return;
    }

    const recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      const last = event.results[event.results.length - 1];
      const transcript = last?.[0]?.transcript ?? '';
      setInput(transcript);
    };
    recognition.onend = () => {
      setListening(false);
      setMood('ready');
    };
    recognition.onerror = () => {
      setListening(false);
      setMood('ready');
    };
    recognitionRef.current = recognition;
    setListening(true);
    setMood('listening');
    recognition.start();
  };

  return (
    <section id="talk" className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.07] shadow-aura backdrop-blur-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-fiixxgold">Live conversation</p>
          <h2 className="mt-1 font-display text-2xl text-white">Talk with Bruce’s twin</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium ${lastOffline ? 'border-amber-300/30 bg-amber-300/10 text-amber-100' : 'border-emerald-300/30 bg-emerald-300/10 text-emerald-100'}`}>
            {lastOffline ? <WifiOff className="h-4 w-4" /> : <Wifi className="h-4 w-4" />}
            {lastOffline ? 'Offline knowledge mode' : 'Cloud AI connected'}
          </span>
          <button
            type="button"
            onClick={toggleVoice}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-fiixxgold"
            aria-label={voiceOn ? 'Mute voice responses' : 'Enable voice responses'}
          >
            {voiceOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div className="h-[28rem] space-y-5 overflow-y-auto px-5 py-6 sm:px-6" aria-live="polite">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[86%] rounded-3xl px-5 py-4 text-[0.95rem] leading-7 shadow-lg ${message.role === 'user' ? 'rounded-br-md bg-fiixxgold text-midnight' : 'rounded-bl-md border border-white/10 bg-midnight/72 text-slate-100'}`}>
              <p className="whitespace-pre-wrap">{message.content}</p>
              {message.offline ? (
                <p className="mt-3 flex items-center gap-2 border-t border-white/10 pt-2 text-[0.7rem] uppercase tracking-[0.2em] text-amber-200/90">
                  <ShieldCheck className="h-3.5 w-3.5" /> Offline verified-knowledge answer
                </p>
              ) : null}
            </div>
          </div>
        ))}
        {busy ? (
          <div className="flex justify-start">
            <div className="rounded-3xl rounded-bl-md border border-white/10 bg-midnight/72 px-5 py-4 text-slate-200">
              <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-fiixxgold" />
              Bruce is thinking…
            </div>
          </div>
        ) : null}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-white/10 px-5 py-4 sm:px-6">
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void submit(prompt)}
              disabled={busy}
              className="min-h-11 shrink-0 rounded-full border border-fiixxgold/25 bg-fiixxgold/10 px-4 text-sm text-champagne transition hover:bg-fiixxgold/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="mr-2 inline h-4 w-4" />
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="flex items-end gap-3">
          <label className="sr-only" htmlFor="bruce-message">Message Bruce’s digital twin</label>
          <textarea
            id="bruce-message"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            maxLength={1000}
            placeholder="Ask about Fiixx, partnerships, film, events, veterans, or TEDx…"
            className="min-h-[3.25rem] flex-1 resize-none rounded-2xl border border-white/15 bg-midnight/78 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-fiixxgold/70 focus:ring-2 focus:ring-fiixxgold/25"
          />
          {recognitionSupported ? (
            <button
              type="button"
              onClick={toggleListening}
              disabled={busy}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border transition focus:outline-none focus:ring-2 focus:ring-fiixxgold ${listening ? 'border-red-300 bg-red-400/25 text-red-100' : 'border-white/15 bg-white/10 text-white hover:bg-white/20'}`}
              aria-label={listening ? 'Stop voice input' : 'Start voice input'}
            >
              <Mic className="h-5 w-5" />
            </button>
          ) : null}
          <button
            type="submit"
            disabled={busy || input.trim().length === 0}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-fiixxgold text-midnight shadow-gold transition hover:bg-champagne disabled:cursor-not-allowed disabled:opacity-45 focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Send message"
          >
            <Send className="h-5 w-5" />
          </button>
        </form>
        <p className="mt-3 text-xs leading-5 text-slate-400">
          AI representation for public information and conversation. It is not Bruce himself, not a private communication channel, and not authorized to make commitments. Voice is a browser-generated approximation, not Bruce’s cloned voice.
        </p>
      </div>
    </section>
  );
}
