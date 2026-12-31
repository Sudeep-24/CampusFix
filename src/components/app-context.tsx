"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  type LocaleCode,
  getLocaleConfig,
  translate,
  SUPPORTED_LOCALES,
} from "@/lib/i18n";

interface AppContextValue {
  locale: LocaleCode;
  setLocale: (code: LocaleCode) => void;
  voiceLang: string;
  setVoiceLang: (lang: string) => void;
  isRtl: boolean;
  t: (key: string, fallback?: string) => string;
  hasFallbackForCurrentLocale: boolean;
  isDemoMode: boolean;
  setDemoMode: (val: boolean) => void;
  selectedCampus: string;
  setSelectedCampus: (name: string) => void;
  readAloudEnabled: boolean;
  setReadAloudEnabled: (val: boolean) => void;
  speak: (text: string) => void;
  stopSpeaking: () => void;
  isSpeaking: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>("en");
  const [voiceLang, setVoiceLangState] = useState("en-IN");
  const [isDemoMode, setDemoModeState] = useState(false);
  const [selectedCampus, setSelectedCampus] = useState("Alliance University, Bengaluru");
  const [readAloudEnabled, setReadAloudEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem("cf-locale") as LocaleCode | null;
      const savedVoice = localStorage.getItem("cf-voice-lang");
      const savedDemo = localStorage.getItem("cf-demo-mode");
      if (savedLocale && SUPPORTED_LOCALES.some((l) => l.code === savedLocale)) {
        setLocaleState(savedLocale);
        const cfg = getLocaleConfig(savedLocale);
        document.documentElement.dir = cfg.dir;
        document.documentElement.lang = cfg.code;
      }
      if (savedVoice) setVoiceLangState(savedVoice);
      if (savedDemo === "true") setDemoModeState(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLocale = useCallback((code: LocaleCode) => {
    setLocaleState(code);
    const cfg = getLocaleConfig(code);
    setVoiceLangState(cfg.voiceLang);
    try {
      localStorage.setItem("cf-locale", code);
      localStorage.setItem("cf-voice-lang", cfg.voiceLang);
    } catch {
      // ignore
    }
    if (typeof document !== "undefined") {
      document.documentElement.dir = cfg.dir;
      document.documentElement.lang = cfg.code;
    }
  }, []);

  const setVoiceLang = useCallback((lang: string) => {
    setVoiceLangState(lang);
    try {
      localStorage.setItem("cf-voice-lang", lang);
    } catch {
      // ignore
    }
  }, []);

  const setDemoMode = useCallback((val: boolean) => {
    setDemoModeState(val);
    try {
      localStorage.setItem("cf-demo-mode", String(val));
    } catch {
      // ignore
    }
  }, []);

  const t = useCallback(
    (key: string, fallback?: string) => translate(locale, key, fallback).text,
    [locale]
  );

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = voiceLang;
      utterance.rate = 0.98;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [voiceLang]
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  const isRtl = getLocaleConfig(locale).dir === "rtl";

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        voiceLang,
        setVoiceLang,
        isRtl,
        t,
        hasFallbackForCurrentLocale: locale !== "en",
        isDemoMode,
        setDemoMode,
        selectedCampus,
        setSelectedCampus,
        readAloudEnabled,
        setReadAloudEnabled,
        speak,
        stopSpeaking,
        isSpeaking,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
