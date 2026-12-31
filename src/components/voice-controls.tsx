"use client";

import React, { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Volume2, Square } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/app-context";
import { cn } from "@/lib/utils";

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function VoiceInputButton({
  onTranscript,
  language,
  className,
  label,
}: {
  onTranscript: (text: string) => void;
  language?: string;
  className?: string;
  label?: string;
}) {
  const { voiceLang } = useApp();
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const w = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      if (!w.SpeechRecognition && !w.webkitSpeechRecognition) {
        setSupported(false);
      }
    }
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const toggleListening = () => {
    if (!supported) {
      toast.info("Voice recognition is not supported in this browser. Please type instead.");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Rec = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Rec) return;

    const recognition = new Rec();
    recognition.lang = language ?? voiceLang;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      if (transcript.trim()) {
        onTranscript(transcript.trim());
      }
    };

    recognition.onerror = (event) => {
      setListening(false);
      if (event.error !== "aborted") {
        toast.error("Microphone capture failed. Check browser permissions or type instead.");
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggleListening}
      title={supported ? (listening ? "Stop listening" : "Voice input") : "Typing fallback (voice unsupported)"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-all",
        listening
          ? "bg-rose-500 text-white shadow-sm shadow-rose-500/30 animate-pulse"
          : "bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-teal-950 dark:hover:text-teal-300",
        className
      )}
    >
      {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
      {label ? <span>{listening ? "Listening..." : label}</span> : null}
    </button>
  );
}

export function ReadAloudButton({
  text,
  label = "Read aloud",
  className,
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const { speak, stopSpeaking, isSpeaking } = useApp();

  return (
    <button
      type="button"
      onClick={() => (isSpeaking ? stopSpeaking() : speak(text))}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-all",
        isSpeaking
          ? "bg-teal-600 text-white"
          : "bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-teal-950 dark:hover:text-teal-300",
        className
      )}
    >
      {isSpeaking ? <Square className="h-3 w-3 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
      <span>{isSpeaking ? "Stop" : label}</span>
    </button>
  );
}
