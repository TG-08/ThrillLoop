import { h, useEffect, useRef } from "../utils/h.js";

export function RealPovModal({ adventure, onClose }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const el = containerRef.current;
    if (el && el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, [onClose]);

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen && el.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen && document.exitFullscreen().catch(() => {});
    }
  };

  if (!adventure) return null;

  return h(
    "div",
    {
      ref: containerRef,
      style: {
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100dvh",
        zIndex: 300,
        background: "#171B1B",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }
    },
    h(
      "div",
      {
        className: "pov-modal-header"
      },
      h(
        "div",
        { style: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: "10px" } },
        h("span", { className: "pill-thrill" }, "REAL-LIFE POV"),
        h("strong", { style: { fontSize: "1.05rem" } }, adventure.name)
      ),
      h(
        "div",
        { style: { display: "flex", gap: "8px", flexWrap: "wrap" } },
        h("button", { className: "ctrl-btn", onClick: handleFullscreen }, "⛶ Fullscreen"),
        h("button", { className: "ctrl-btn primary", onClick: onClose }, "✕ Close")
      )
    ),
    h(
      "div",
      { style: { flex: 1, width: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0b1a13", overflow: "hidden" } },
      h("video", {
        ref: videoRef,
        src: adventure.videoSrc,
        controls: true,
        autoPlay: true,
        playsInline: true,
        onTimeUpdate: (e) => {
          if (adventure.clipMaxSeconds && e.currentTarget.currentTime >= adventure.clipMaxSeconds) {
            e.currentTarget.currentTime = 0;
          }
        },
        style: { width: "100%", height: "100%", objectFit: "cover", display: "block" }
      })
    )
  );
}
