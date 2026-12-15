import { h, useState } from "../utils/h.js";
import { SafetyDashboard } from "./SafetyDashboard.js";
import { ThrillStatistics } from "./ThrillStatistics.js";

const BUCKETLISTT_TEAM_TAG = "404SleepNotFound";
const BUCKETLISTT_FALLBACK_URL = "https://www.bucketlistt.com/";

const BUCKETLISTT_CATEGORY_URLS = {
  rafting: "https://www.bucketlistt.com/river-rafting",
  bungee: "https://www.bucketlistt.com/bungee-jumping-in-rishikesh",
  paragliding: "https://www.bucketlistt.com/paragliding",
  ziplining: "https://www.bucketlistt.com/zipline",
  balloon: "https://www.bucketlistt.com/hot-air-balloon"
};

export function getBucketlisttCategoryUrl(adventure) {
  const baseUrl = BUCKETLISTT_CATEGORY_URLS[adventure?.id] || BUCKETLISTT_FALLBACK_URL;
  const url = new URL(baseUrl);
  url.searchParams.set("utm_source", BUCKETLISTT_TEAM_TAG);
  url.searchParams.set("ref", BUCKETLISTT_TEAM_TAG);
  url.searchParams.set("team", BUCKETLISTT_TEAM_TAG);
  return url.toString();
}

export function AdventureDetails({ adventure, onBack, onCustomizeSquad, onWatchRealPov, onShareTrip }) {
  const [tab, setTab] = useState("overview");
  const bookingUrl = getBucketlisttCategoryUrl(adventure);

  const tabs = [
    { id: "overview", label: "A. Adventure Overview" },
    { id: "safety", label: "B. Safety & Equipment" },
    { id: "stats", label: "C. Thrill Statistics" },
    { id: "fun", label: "D. Fun & Experience" }
  ];

  return h(
    "div",
    { className: "page-wrap" },
    h(
      "div",
      { className: "container" },
      h(
        "div",
        { className: "section-header", style: { marginBottom: "28px" } },
        h(
          "div",
          null,
          h(
            "button",
            {
              className: "btn-secondary btn-sm",
              onClick: onBack,
              style: { marginBottom: "14px" }
            },
            "← All Adventures"
          ),
          h("div", { className: "section-kicker" }, adventure.tagline),
          h("h1", { className: "section-title" }, adventure.name),
          h("p", { style: { color: "var(--text-secondary)", maxWidth: "660px", marginTop: "6px" } }, adventure.shortDesc)
        ),
        h(
          "div",
          { style: { display: "flex", flexWrap: "wrap", gap: "10px" } },
          onWatchRealPov &&
            h(
              "button",
              { className: "btn-secondary", onClick: () => onWatchRealPov(adventure) },
              "🎥 Watch Real-Life POV"
            ),
          onShareTrip &&
            h(
              "a",
              {
                href: `?adventure=${encodeURIComponent(adventure.id)}&share=1`,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "btn-secondary share-trip-btn"
              },
              "↗ Share Trip"
            ),
          h(
            "button",
            { className: "btn-secondary", onClick: onCustomizeSquad },
            "Personalize Your Squad →"
          ),
          h(
            "button",
            {
              type: "button",
              className: "btn-primary btn-book-now",
              "data-booking-url": bookingUrl,
              onClick: () => {
                window.location.href = bookingUrl;
              }
            },
            "Book Now →"
          )
        )
      ),
      h(
        "div",
        { className: "tabs-bar" },
        tabs.map((t) =>
          h(
            "button",
            {
              key: t.id,
              className: `tab-btn ${tab === t.id ? "active" : ""}`,
              onClick: () => setTab(t.id)
            },
            t.label
          )
        )
      ),
      tab === "overview" &&
      h(
        "div",
        { className: "info-grid-2" },
        h("div", { className: "glass-card info-box" }, h("h4", null, "What Is It?"), h("p", null, adventure.overview.whatIsIt)),
        h("div", { className: "glass-card info-box" }, h("h4", null, "How Does It Work?"), h("p", null, adventure.overview.howItWorks)),
        h("div", { className: "glass-card info-box" }, h("h4", null, "Common Locations"), h("p", null, adventure.overview.commonLocations)),
        h("div", { className: "glass-card info-box" }, h("h4", null, "During the Experience"), h("p", null, adventure.overview.duringExperience)),
        h("div", { className: "glass-card info-box" }, h("h4", null, "What to Expect"), h("p", null, adventure.overview.whatToExpect))
      ),
      tab === "safety" && h(SafetyDashboard, { safety: adventure.safety }),
      tab === "stats" && h(ThrillStatistics, { stats: adventure.stats }),
      tab === "fun" &&
      h(
        "div",
        { className: "info-grid-2" },
        h("div", { className: "glass-card info-box" }, h("h4", null, "Most Exciting Moments"), h("p", null, adventure.fun.excitingMoments)),
        h("div", { className: "glass-card info-box" }, h("h4", null, "Unique Features"), h("p", null, adventure.fun.uniqueFeatures)),
        h("div", { className: "glass-card info-box" }, h("h4", null, "Teamwork Opportunities"), h("p", null, adventure.fun.teamworkOpportunities)),
        h("div", { className: "glass-card info-box" }, h("h4", null, "Memorable Moments & Why People Love It"), h("p", null, `${adventure.fun.memorableMoments} ${adventure.fun.whyPeopleEnjoy}`))
      )
    )
  );
}
