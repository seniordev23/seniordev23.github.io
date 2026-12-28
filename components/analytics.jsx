"use client";
import Script from "next/script";
import { useEffect, useState } from "react";
const id = process.env.NEXT_PUBLIC_GA_ID;
export default function Analytics() {
  const [choice, set] = useState("waiting");
  useEffect(() => {
    if (!id || navigator.globalPrivacyControl || navigator.doNotTrack === "1")
      return;
    try {
      set(localStorage.getItem("ga-preference") || "ask");
    } catch {}
  }, []);
  function choose(v) {
    localStorage.setItem("ga-preference", v);
    set(v);
    if (v === "no" && choice === "yes") {
      window["ga-disable-" + id] = true;
      window.location.reload();
    }
  }
  if (choice === "waiting") return null;
  return (
    <div className="my-6 text-sm">
      {choice === "yes" && (
        <Script
          src={"https://www.googletagmanager.com/gtag/js?id=" + id}
          onReady={() => {
            window.dataLayer = window.dataLayer || [];
            function gtag() {
              window.dataLayer.push(arguments);
            }
            gtag("js", new Date());
            gtag("config", id, {
              allow_google_signals: false,
              allow_ad_personalization_signals: false,
            });
          }}
        />
      )}
      {choice === "ask" ? (
        <div className="fixed bottom-4 left-4 right-4 z-40 max-w-md rounded-xl border bg-white p-5 shadow-xl">
          Allow Google Analytics to measure page views, visitor countries and
          referral sources using cookies?
          <div className="mt-3 flex gap-6">
            <button className="underline" onClick={() => choose("yes")}>
              Allow analytics
            </button>
            <button onClick={() => choose("no")}>Decline</button>
          </div>
        </div>
      ) : (
        <button
          className="underline"
          onClick={() => choose(choice === "yes" ? "no" : "yes")}
        >
          {choice === "yes" ? "Disable" : "Enable"} Google Analytics
        </button>
      )}
    </div>
  );
}
