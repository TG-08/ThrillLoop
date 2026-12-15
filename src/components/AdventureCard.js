import { h, useEffect, useRef } from "../utils/h.js";
import { registerThreeCard } from "../utils/threeCardEngine.js";

export function AdventureCard({ adventure, onLearnMore, onExperience, onWatchRealPov, onShareTrip }) {
  const cardRef = useRef(null);
  const mediaRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    return registerThreeCard(cardRef.current, mediaRef.current);
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return undefined;
    const mql =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    const sync = () => {
      if (mql?.matches || document.hidden) {
        vid.pause();
      } else {
        vid.play().catch(() => {});
      }
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    if (mql?.addEventListener) mql.addEventListener("change", sync);
    else if (mql?.addListener) mql.addListener(sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      if (mql?.removeEventListener) mql.removeEventListener("change", sync);
      else if (mql?.removeListener) mql.removeListener(sync);
    };
  }, []);

  return h(
    "article",
    {
      ref: cardRef,
      className: "glass-card adventure-card",
      onClick: () => onLearnMore(adventure)
    },
    h(
      "div",
      { className: "card-preview" },
      h(
        "div",
        { ref: mediaRef, className: "card-preview-media" },
        h("video", {
          ref: videoRef,
          src: adventure.videoSrc,
          autoPlay: true,
          loop: true,
          muted: true,
          playsInline: true,
          preload: "metadata",
          onTimeUpdate: (e) => {
            if (adventure.clipMaxSeconds && e.currentTarget.currentTime >= adventure.clipMaxSeconds) {
              e.currentTarget.currentTime = 0;
            }
          },
          style: { width: "100%", height: "100%", objectFit: "cover", display: "block" }
        })
      ),
      h(
        "div",
        { className: "card-badge-row" },
        h("span", { className: "pill-dark" }, adventure.difficulty),
        h("span", { className: "pill-thrill" }, `Thrill ${adventure.thrillRating}/10`)
      )
    ),
    h(
      "div",
      { className: "card-body" },
      h("h3", { className: "card-title" }, adventure.name),
      h("p", { className: "card-desc" }, adventure.shortDesc),
      h(
        "div",
        { className: "card-meta" },
        h("span", null, adventure.difficulty),
        h("span", null, adventure.duration.split("·")[0].trim())
      ),
      h(
        "div",
        { className: "card-actions", onClick: (e) => e.stopPropagation() },
        h(
          "button",
          {
            className: "btn-secondary btn-sm",
            onClick: () => onLearnMore(adventure)
          },
          "Learn More"
        ),
        h(
          "button",
          {
            className: "btn-primary btn-sm",
            onClick: () => onExperience(adventure)
          },
          "Experience Now"
        )
      ),
      onWatchRealPov &&
        h(
          "button",
          {
            className: "btn-secondary btn-sm",
            onClick: (e) => {
              e.stopPropagation();
              onWatchRealPov(adventure);
            },
            style: { width: "100%", marginTop: "8px", borderColor: "var(--border-color)" }
          },
          "🎥 Watch Real-Life POV (Fullscreen)"
        ),
      onShareTrip &&
        h(
          "a",
          {
            href: `?adventure=${encodeURIComponent(adventure.id)}&share=1`,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn-secondary btn-sm share-trip-btn",
            onClick: (e) => {
              e.stopPropagation();
            },
            style: { width: "100%", marginTop: "8px", borderColor: "var(--border-color)" }
          },
          "↗ Share Trip"
        )
    )
  );
}
