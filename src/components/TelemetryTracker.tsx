"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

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
  const initialMountRef = useRef(true);
  const currentPathRef = useRef(pathname || "/");
  const visibleSinceRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef(0);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const sessionId = getSessionId();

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
        });
      }
    };

    const previousPath = currentPathRef.current;
    if (!initialMountRef.current && previousPath !== pathname) {
      flushDwell(previousPath);
      const params = new URLSearchParams(window.location.search);
      sendBeaconJson("/api/telemetry/visit", {
        path: pathname,
        referrer: document.referrer || "",
        utm_source: params.get("utm_source") || "",
        session_id: sessionId,
      });
    } else if (initialMountRef.current) {
      // Initial HTML load is already logged on the server so non-JS bots are counted too.
      initialMountRef.current = false;
    }

    currentPathRef.current = pathname;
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
