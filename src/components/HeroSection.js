import { h, useEffect, useRef } from "../utils/h.js";
import { renderAdventureFrame } from "../utils/povRenderer.js";

export function HeroSection({ onExplore, onHowItWorks }) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const heroRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    let rafId = null;
    const start = performance.now();
    const mql =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    let reduced = Boolean(mql?.matches);

    const resize = () => {
      canvas.width = canvas.offsetWidth || 1280;
      canvas.height = canvas.offsetHeight || 720;
      renderAdventureFrame(ctx, canvas.width, canvas.height, "hero", 0, { isPreview: true });
    };
    resize();
    window.addEventListener("resize", resize);

    const syncVideoPlayback = () => {
      if (!video) return;
      if (reduced || document.hidden) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };
    syncVideoPlayback();

    const loop = (now) => {
      // Only animate fallback canvas when background video is not actively providing frames
      const videoReady = video && video.readyState >= 2 && !video.paused;
      if (!document.hidden && !reduced && !videoReady) {
        const t = (now - start) / 1000;
        renderAdventureFrame(ctx, canvas.width, canvas.height, "hero", t, { isPreview: true });
      }
      if (!reduced) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    };

    if (!reduced) {
      rafId = requestAnimationFrame(loop);
    }

    const onReducedChange = (e) => {
      reduced = Boolean(e.matches);
      syncVideoPlayback();
      if (reduced && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!reduced && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    };

    document.addEventListener("visibilitychange", syncVideoPlayback);
    if (mql?.addEventListener) mql.addEventListener("change", onReducedChange);
    else if (mql?.addListener) mql.addListener(onReducedChange);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", syncVideoPlayback);
      if (mql?.removeEventListener) mql.removeEventListener("change", onReducedChange);
      else if (mql?.removeListener) mql.removeListener(onReducedChange);
    };
  }, []);

  return h(
    "section",
    { className: "hero-section", ref: heroRef },
    h("canvas", { ref: canvasRef, className: "hero-bg-canvas" }),
    h("video", {
      ref: videoRef,
      src: "./assets/videos/paragliding.mp4",
      autoPlay: true,
      loop: true,
      muted: true,
      playsInline: true,
      preload: "metadata",
      className: "hero-bg-canvas",
      style: { objectFit: "cover" }
    }),
    h("div", { className: "hero-vignette" }),
    h(
      "div",
      { className: "container hero-content" },
      h("div", { className: "hero-badge" }, "THRILLLOOP · CHOOSE THE THRILL. LIVE THE LOOP."),
      h(
        "h1",
        { className: "hero-title" },
        "THE WORLD IS YOUR ",
        h("span", { className: "highlight" }, "PLAYGROUND.")
      ),
      h(
        "p",
        { className: "hero-subtitle" },
        "Experience extraordinary adventures with your squad. Choose your thrill, personalize your crew, and step into an unforgettable virtual experience."
      ),
      h(
        "div",
        { className: "hero-actions" },
        h(
          "button",
          { className: "btn-primary", onClick: onExplore },
          "EXPLORE ADVENTURES →"
        ),
        h(
          "button",
          { className: "btn-secondary", onClick: onHowItWorks },
          "HOW IT WORKS"
        )
      ),
      h(
        "div",
        { className: "hero-metrics" },
        h("div", null, h("div", { className: "metric-val" }, "5"), h("div", { className: "metric-lbl" }, "POV Adventures")),
        h("div", null, h("div", { className: "metric-val" }, "30s"), h("div", { className: "metric-lbl" }, "6-Scene Cinema")),
        h("div", null, h("div", { className: "metric-val" }, "100%"), h("div", { className: "metric-lbl" }, "Squad Personalized"))
      )
    )
  );
}
