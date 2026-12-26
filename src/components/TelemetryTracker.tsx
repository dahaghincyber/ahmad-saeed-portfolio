"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext";

const SESSION_KEY = "as-sess-id";

function getSessionId() {
  try {
    let id = window.sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function makePageviewToken(pathname: string) {
  return `${pathname}:${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function sendBeaconJson(url: string, payload: Record<string, unknown>) {
  const data = JSON.stringify(payload);
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([data], { type: "application/json" });
      if (navigator.sendBeacon(url, blob)) return;
    }
  } catch {
    // Fallback to fetch
  }
  try {
    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: data,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Static host without API: ignore silently
  }
}

export default function TelemetryTracker() {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const langRef = useRef(lang);
  const initialMountRef = useRef(true);
  const currentPathRef = useRef(pathname || "/");
  const visibleSinceRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef(0);
  const lastVisitRef = useRef<{ path: string; at: number; token: string } | null>(null);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const sessionId = getSessionId();
    const activePath = pathname;

    const visitPayload = (path: string) => {
      const params = new URLSearchParams(window.location.search);
      const token = makePageviewToken(path);
      lastVisitRef.current = { path, at: Date.now(), token };
      return {
        path,
        pageview_id: token,
        referrer: document.referrer || "",
        utm_source: params.get("utm_source") || "",
        session_id: sessionId,
        lang: langRef.current || document.documentElement.lang || "en",
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight,
        },
        screen: {
          width: window.screen?.width || window.innerWidth,
          height: window.screen?.height || window.innerHeight,
        },
      };
    };

    const flushDwell = (pathToFlush: string) => {
      if (visibleSinceRef.current !== null) {
        accumulatedMsRef.current += Math.max(0, Date.now() - visibleSinceRef.current);
        visibleSinceRef.current = document.visibilityState === "visible" ? Date.now() : null;
      }
      const seconds = Math.round(accumulatedMsRef.current / 1000);
      if (seconds >= 1) {
        accumulatedMsRef.current = 0;
        sendBeaconJson("/api/telemetry/dwell", {
          path: pathToFlush,
          duration_seconds: Math.min(seconds, 1800),
          session_id: sessionId,
          lang: langRef.current || document.documentElement.lang || "en",
        });
      }
    };

    const previousPath = currentPathRef.current;
    const lastVisit = lastVisitRef.current;
    const isStrictModeDuplicate =
      lastVisit &&
      lastVisit.path === activePath &&
      Date.now() - lastVisit.at < 900;

    if (!initialMountRef.current && previousPath !== activePath) {
      flushDwell(previousPath);
      sendBeaconJson("/api/telemetry/visit", visitPayload(activePath));
    } else if (initialMountRef.current) {
      // Always send a verified JS visit beacon on initial page load too.
      if (!isStrictModeDuplicate) {
        sendBeaconJson("/api/telemetry/visit", visitPayload(activePath));
      }
      initialMountRef.current = false;
    }

    currentPathRef.current = activePath;
    accumulatedMsRef.current = 0;
    visibleSinceRef.current = document.visibilityState === "visible" ? Date.now() : null;

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        flushDwell(currentPathRef.current);
        visibleSinceRef.current = null;
      } else {
        visibleSinceRef.current = Date.now();
      }
    };

    const onPageHide = () => {
      flushDwell(currentPathRef.current);
      visibleSinceRef.current = null;
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [pathname]);

  return null;
}
