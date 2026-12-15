import { h, useState, useEffect } from "../utils/h.js";
import { CinematicPlayer } from "./CinematicPlayer.js";

export function VideoGenerator({
  adventure,
  squadName,
  members,
  onCustomizeSquad,
  onViewInfo,
  onChooseAnother,
  onWatchRealPov
}) {
  const [generating, setGenerating] = useState(true);

  useEffect(() => {
    setGenerating(true);
    const timer = setTimeout(() => setGenerating(false), 1100);
    return () => clearTimeout(timer);
  }, [adventure.id, squadName, members.length]);

  return h(
    "div",
    { className: "page-wrap" },
    h(
      "div",
      { className: "container" },
      h(
        "div",
        { className: "section-header", style: { marginBottom: "24px" } },
        h(
          "div",
          null,
          h(
            "button",
            {
              className: "btn-secondary btn-sm",
              onClick: onCustomizeSquad,
              style: { marginBottom: "14px" }
            },
            "← Back"
          ),
          h("div", { className: "section-kicker" }, "PERSONALIZED CINEMATIC POV"),
          h("h1", { className: "section-title" }, `${squadName}: ${adventure.name}`)
        ),
        h(
          "div",
          { style: { display: "flex", flexWrap: "wrap", gap: "10px" } },
          onWatchRealPov &&
            h("button", { className: "btn-secondary btn-sm", onClick: () => onWatchRealPov(adventure) }, "🎥 Real-Life POV"),
          h("button", { className: "btn-secondary btn-sm", onClick: onCustomizeSquad }, "✎ Edit Squad"),
          h("button", { className: "btn-secondary btn-sm", onClick: onViewInfo }, "ℹ Safety & Stats"),
          h("button", { className: "btn-secondary btn-sm", onClick: onChooseAnother }, "Switch Adventure")
        )
      ),
      generating
        ? h(
            "div",
            {
              className: "glass-card",
              style: { padding: "80px 24px", textAlign: "center" }
            },
            h("div", { className: "pill-thrill", style: { display: "inline-block", marginBottom: "16px" } }, "SYNCHRONIZING MASTER CLOCK"),
            h("h2", { style: { fontSize: "1.8rem", marginBottom: "10px", color: "var(--text-primary)" } }, `Composing ${squadName}'s ${adventure.name} Movie...`),
            h("p", { style: { color: "var(--text-secondary)" } }, `Integrating ${members.length} squad member${members.length === 1 ? "" : "s"}, 6-scene timeline, interactive hotspots, and local audio.`)
          )
        : h(CinematicPlayer, { adventure, squadName, members, onWatchRealPov }),
      h(
        "div",
        { className: "disclaimer-banner", style: { marginTop: "20px" } },
        "Simulated Virtual Experience: This personalized 30-second POV movie combines interactive first-person visuals with your uploaded squad cards and photos for entertainment and educational exploration."
      )
    )
  );
}
