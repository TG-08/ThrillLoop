import { h } from "../utils/h.js";

export function Footer() {
  return h(
    "footer",
    { className: "footer" },
    h(
      "div",
      {
        className: "container",
        style: {
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px"
        }
      },
      h(
        "div",
        null,
        h("strong", { style: { color: "var(--text-primary)", letterSpacing: "0.08em" } }, "THRILLLOOP"),
        " — Choose the Thrill. Live the Loop. · Your Squad. Your Adventure. Your Story."
      ),
      h(
        "div",
        null,
        "Virtual POV Adventure Platform · Simulated experiences for entertainment & education."
      )
    )
  );
}
