"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

/** Chromium's install prompt, which it offers once a site can be installed. */
type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Where = "installed" | "prompt" | "ios" | "menu";

function standalone(): boolean {
  return (
    matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/**
 * Adding Axiom to a home screen or dock, so it opens in a window of its own:
 * one button where the browser offers it, the steps where it does not.
 */
const subscribe = (change: () => void) => {
  const mode = matchMedia("(display-mode: standalone)");
  mode.addEventListener("change", change);
  return () => mode.removeEventListener("change", change);
};
const platform = (): Where => (standalone() ? "installed" : isIos() ? "ios" : "menu");

export function InstallApp() {
  const found = useSyncExternalStore(subscribe, platform, () => "menu" as Where);
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    const offered = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    };
    const done = () => {
      setPrompt(null);
      setInstalled(true);
    };
    window.addEventListener("beforeinstallprompt", offered);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", offered);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  const where: Where = installed ? "installed" : prompt ? "prompt" : found;

  return (
    <div className="space-y-4" data-testid="install-app">
      {where === "installed" ? (
        <p className="text-body text-fg-secondary">
          Axiom is installed on this device, and opens in a window of its own.
        </p>
      ) : where === "prompt" && prompt ? (
        <>
          <p className="text-body text-fg-secondary">
            Add Axiom to this device, and it opens in a window of its own, like an app.
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={async () => {
              await prompt.prompt();
              const { outcome } = await prompt.userChoice;
              setPrompt(null);
              if (outcome === "accepted") setInstalled(true);
              else setNote("Not installed. You can install it later from the browser's menu.");
            }}
          >
            Install Axiom
          </Button>
        </>
      ) : where === "ios" ? (
        <p className="text-body text-fg-secondary">
          In Safari, tap Share, then Add to Home Screen. Axiom then opens from its own icon, in a
          window of its own.
        </p>
      ) : (
        <p className="text-body text-fg-secondary">
          Your browser can add Axiom to your home screen or dock: look in its menu for Install
          Axiom, or Add to Home Screen.
        </p>
      )}
      {note ? <p className="text-small text-fg-faint">{note}</p> : null}
    </div>
  );
}
