"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AppearanceProvider } from "@/features/appearance/appearance-provider";
import { audioEngine } from "@/features/audio/audio-engine";
import { AudioProvider } from "@/features/audio/audio-provider";
import { audioSettings } from "@/features/audio/audio-settings";
import { JournalScreen } from "@/features/journal/journal-screen";
import { ProfileScreen } from "@/features/profile/profile-screen";
import { ReceivedRouteScreen } from "@/features/routes/received-route-screen";
import { RouteEditorScreen } from "@/features/routes/route-editor-screen";
import { decodeRoute, findToken, routeContent } from "@/features/routes/route-link";
import type { ReadingRoute } from "@/features/routes/route-model";
import { RouteScreen } from "@/features/routes/route-screen";
import { RoutesScreen } from "@/features/routes/routes-screen";
import {
  activeRoute,
  findRoute,
  LIBRARY,
  markDayDone,
  newRouteId,
  routesStore,
} from "@/features/routes/routes-store";
import { ClosingScreen } from "@/features/session/closing-screen";
import { lastQuestions } from "@/features/session/last-questions";
import { pickQuestions } from "@/features/session/questions";
import { SessionScreen } from "@/features/session/session-screen";
import { EMPTY_DRAFT, planPrayer, type Prayer } from "@/features/setup/prayer";
import { durationSettings } from "@/features/setup/session-settings";
import { SetupScreen } from "@/features/setup/setup-screen";
import { isWatch } from "@/features/watch/detect-watch";
import { WatchApp } from "@/features/watch/watch-app";
import { WelcomeScreen } from "@/features/welcome/welcome-screen";
import { welcomeStore } from "@/features/welcome/welcome-store";

type View =
  | { name: "setup" }
  | { name: "session"; prayer: Prayer }
  | { name: "closing"; prayer: Prayer }
  | { name: "journal" }
  | { name: "profile" }
  | { name: "welcome" }
  | { name: "received"; route: ReadingRoute | null; token: string }
  | { name: "routes" }
  | { name: "route"; id: string }
  | { name: "editor"; id: string | null };

const SETUP: View = { name: "setup" };
const ROUTES: View = { name: "routes" };

/** Qué pantalla abre una ruta compartida; si ya se tiene, va directo a ella. */
async function viewForToken(token: string): Promise<View> {
  const shared = await decodeRoute(token, newRouteId());
  if (shared && "libraryId" in shared) {
    const known = LIBRARY.some(({ id }) => id === shared.libraryId);
    return known
      ? { name: "route", id: shared.libraryId }
      : { name: "received", route: null, token };
  }
  if (!shared) return { name: "received", route: null, token };
  const content = routeContent(shared.route);
  const owned = routesStore.get().custom.find((route) => routeContent(route) === content);
  return owned ? { name: "route", id: owned.id } : { name: "received", route: shared.route, token };
}

const neverChanges = () => () => {};

export function LectioApp() {
  const watch = useSyncExternalStore(neverChanges, isWatch, () => false);
  return watch ? <WatchApp /> : <PhoneApp />;
}

function PhoneApp() {
  const [view, setView] = useState<View>(SETUP);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [commitment, setCommitment] = useState("");
  /** El último paso terminó hace rato: se apaga el sonido por si la persona ya duerme. */
  const [resting, setResting] = useState(false);
  const routes = routesStore.useStore();
  const welcome = welcomeStore.useStore();
  const goSetup = useCallback(() => setView(SETUP), []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  useEffect(() => {
    // Al hidratar, el valor aún es el de fábrica; se muestra con el guardado ya pintado.
    if (welcome === welcomeStore.get()) delete document.documentElement.dataset.welcome;
  }, [welcome]);

  const openToken = useCallback(async (token: string) => {
    const next = await viewForToken(token);
    // Un link nunca interrumpe la oración.
    setView((current) =>
      current.name === "session" || current.name === "closing" ? current : next,
    );
  }, []);

  useEffect(() => {
    function readHash() {
      const token = findToken(location.hash);
      if (!token) return;
      history.replaceState(null, "", location.pathname);
      void openToken(token);
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, [openToken]);

  function begin() {
    void audioEngine.unlock().then(() => {
      if (audioSettings.get().bell) audioEngine.bell();
    });
    // Cierra el teclado antes de pasar a pantalla completa.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const plan = planPrayer(draft, activeRoute(routes), durationSettings.get());
    const stepQuestions = pickQuestions(plan.rhythm, lastQuestions.get());
    lastQuestions.set(stepQuestions);
    setView({ name: "session", prayer: { ...plan, stepQuestions } });
  }

  function finish(prayer: Prayer) {
    if (prayer.step) markDayDone(prayer.step.route, prayer.step.index);
    setView({ name: "closing", prayer });
  }

  function screen() {
    // Un link compartido se abre primero; la bienvenida espera al inicio.
    const name = view.name === "setup" && welcome === "pending" ? "welcome" : view.name;
    if (name === "welcome") {
      return (
        <WelcomeScreen
          onDone={() => {
            setDraft((value) => ({ ...value, free: false }));
            goSetup();
          }}
          onOpenRoutes={() => setView(ROUTES)}
        />
      );
    }
    switch (view.name) {
      case "setup":
        return (
          <SetupScreen
            draft={draft}
            active={activeRoute(routes)}
            onChange={setDraft}
            onBegin={begin}
            onOpenJournal={() => setView({ name: "journal" })}
            onOpenProfile={() => setView({ name: "profile" })}
            onOpenRoutes={() => setView(ROUTES)}
            onOpenRoute={(id) => setView({ name: "route", id })}
          />
        );
      case "session":
        return (
          <SessionScreen
            prayer={view.prayer}
            commitment={commitment}
            onCommitmentChange={setCommitment}
            onRest={setResting}
            onFinish={() => finish(view.prayer)}
            onExit={goSetup}
          />
        );
      case "closing":
        return (
          <ClosingScreen
            prayer={view.prayer}
            commitment={commitment.trim()}
            onDone={() => {
              setDraft(EMPTY_DRAFT);
              setCommitment("");
              goSetup();
            }}
          />
        );
      case "journal":
        return <JournalScreen onBack={goSetup} />;
      case "profile":
        return (
          <ProfileScreen onBack={goSetup} onOpenWelcome={() => setView({ name: "welcome" })} />
        );
      case "received":
        return (
          <ReceivedRouteScreen
            route={view.route}
            token={view.token}
            onClose={() => setView(ROUTES)}
            onSaved={(id) => setView({ name: "route", id })}
          />
        );
      case "route": {
        const route = findRoute(routes, view.id);
        if (route) {
          return (
            <RouteScreen
              key={route.id}
              route={route}
              onBack={() => setView(ROUTES)}
              onFollow={() => {
                setDraft((value) => ({ ...value, free: false }));
                goSetup();
              }}
              onEdit={() => setView({ name: "editor", id: route.id })}
            />
          );
        }
        break;
      }
      case "editor": {
        const { id } = view;
        return (
          <RouteEditorScreen
            source={findRoute(routes, id)}
            editing={id !== null && !LIBRARY.some((route) => route.id === id)}
            onCancel={() => setView(id ? { name: "route", id } : ROUTES)}
            onSaved={(saved) => setView({ name: "route", id: saved })}
          />
        );
      }
    }
    return (
      <RoutesScreen
        onBack={goSetup}
        onOpen={(id) => setView({ name: "route", id })}
        onCreate={() => setView({ name: "editor", id: null })}
        onToken={openToken}
      />
    );
  }

  const phase =
    view.name === "session" && !resting
      ? "live"
      : view.name === "session" || view.name === "closing"
        ? "ended"
        : "idle";

  return (
    <AppearanceProvider>
      <AudioProvider phase={phase}>{screen()}</AudioProvider>
    </AppearanceProvider>
  );
}
