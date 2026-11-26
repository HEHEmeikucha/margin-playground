"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { objectCount } from "./hero-scene-config";

const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode; onUnavailable: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch(error: Error) {
    console.error("The Dream Bin could not render; showing its still.", error);
    this.props.onUnavailable();
  }

  render() { return this.state.failed ? null : this.props.children; }
}

type SceneStatus = "still" | "loading" | "ready" | "unavailable";

function supportsWebGL() {
  try {
    const context = document.createElement("canvas").getContext("webgl2", { powerPreference: "low-power" });
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch (error) {
    console.warn("The Dream Bin could not check WebGL; showing its still.", error);
    return false;
  }
}

export function HeroVisual() {
  const layer = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<SceneStatus>("still");
  const [active, setActive] = useState(false);

  const reveal = useCallback(() => setStatus((current) => current === "loading" ? "ready" : current), []);
  const unavailable = useCallback(() => setStatus("unavailable"), []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const slow = window.matchMedia("(update: slow)");
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const constrained = (device.deviceMemory ?? 8) <= 2 || device.connection?.saveData;
    let inView = !("IntersectionObserver" in window);
    let supported: boolean | undefined;

    function update() {
      const allowScene = !motion.matches && !slow.matches && !constrained;
      const visible = allowScene && inView && !document.hidden;
      if (visible && supported === undefined) supported = supportsWebGL();
      setActive(visible && supported === true);
      setStatus((current) => {
        if (current === "unavailable") return current;
        if (!allowScene) return "still";
        if (supported === false) return "unavailable";
        return current === "still" && visible ? "loading" : current;
      });
    }

    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); })
      : null;
    if (layer.current) observer?.observe(layer.current);
    motion.addEventListener("change", update);
    slow.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", update);
      slow.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <div className="issue-plate" data-scene-state={status}>
      <figure className="issue-figure">
        <div
          ref={layer}
          className="issue-scene"
          role="img"
          aria-label="A transparent cabinet full of curious objects: a coral resin blob, silver loop, lavender jelly, paper crane, spiny shell and small trinkets."
        >
          <picture className="issue-scene-still" aria-hidden="true">
            <source media="(max-width: 600px)" srcSet="/images/dream-bin-compact.webp" width={600} height={500} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/dream-bin-wide.webp" alt="" width={960} height={680} fetchPriority="high" />
          </picture>
          {(status === "loading" || status === "ready") && (
            <div className="issue-scene-surface" aria-hidden="true">
              <SceneBoundary onUnavailable={unavailable}>
                <HeroScene {...{ active }} onReady={reveal} onUnavailable={unavailable} />
              </SceneBoundary>
            </div>
          )}
        </div>
        <figcaption className="issue-plate-caption">
          <span>Fig. 01 / The Dream Bin</span>
          <span>{objectCount} objects inside</span>
        </figcaption>
      </figure>
      <div className="issue-bin-notes">
        <span>A cabinet of curious things</span>
        <a href="/assets/3d/dream-bin/credits.txt">Asset credits</a>
      </div>
    </div>
  );
}
