import { h } from "../utils/h.js";
import { ADVENTURES } from "../data/adventures.js";
import { AdventureCard } from "./AdventureCard.js";

export function AdventureSelection({ onLearnMore, onExperience, onWatchRealPov, onShareTrip, compact = false }) {
  return h(
    "section",
    { className: compact ? "section" : "page-wrap", id: "adventures-section" },
    h(
      "div",
      { className: "container" },
      h(
        "div",
        { className: "section-header" },
        h(
          "div",
          null,
          h("div", { className: "section-kicker" }, "CHOOSE YOUR THRILL"),
          h("h2", { className: "section-title" }, "Five Signature POV Adventures")
        ),
        h(
          "p",
          { style: { color: "var(--text-secondary)", maxWidth: "420px", fontSize: "0.94rem" } },
          "Select an adventure to inspect its safety gear, thrill ratings, and launch your personalized squad movie."
        )
      ),
      h(
        "div",
        { className: "adventure-grid" },
        ADVENTURES.map((adv) =>
          h(AdventureCard, {
            key: adv.id,
            adventure: adv,
            onLearnMore,
            onExperience,
            onWatchRealPov,
            onShareTrip
          })
        )
      )
    )
  );
}
