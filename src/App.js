import { h, Fragment, useState, useEffect } from "./utils/h.js";
import { ADVENTURES } from "./data/adventures.js";
import { loadSquadState, saveSquadState } from "./utils/storage.js";
import { Navbar } from "./components/Navbar.js";
import { HeroSection } from "./components/HeroSection.js";
import { AdventureSelection } from "./components/AdventureSelection.js";
import { AdventureDetails } from "./components/AdventureDetails.js";
import { SquadBuilder } from "./components/SquadBuilder.js";
import { VideoGenerator } from "./components/VideoGenerator.js";
import { RealPovModal } from "./components/RealPovModal.js";
import { ShareTripModal } from "./components/ShareTripModal.js";
import { Footer } from "./components/Footer.js";
import { ThreeCursor } from "./components/ThreeCursor.js";

function HowItWorksSection({ onExplore }) {
  const steps = [
    { num: "01", title: "Choose Your Thrill", desc: "Pick from White Water Rafting, Bungee Jumping, Paragliding, Zip Lining, or Hot Air Balloon." },
    { num: "02", title: "Explore Safety & Stats", desc: "Inspect equipment, safety protocols, risks, and illustrative thrill ratings in our 4-part dashboard." },
    { num: "03", title: "Personalize Your Squad", desc: "Name your crew, upload friends' real photos, and arrange your starring lineup." },
    { num: "04", title: "Live the Loop", desc: "Watch a synchronized 30-second 6-scene POV movie with interactive gear & squad hotspots." }
  ];

  return h(
    "section",
    {
      className: "section",
      id: "how-it-works",
      style: {
        background: "var(--bg-secondary)",
        borderTop: "1px solid var(--border-color)",
        borderBottom: "1px solid var(--border-color)"
      }
    },
    h(
      "div",
      { className: "container" },
      h(
        "div",
        { className: "section-header" },
        h(
          "div",
          null,
          h("div", { className: "section-kicker" }, "HOW IT WORKS"),
          h("h2", { className: "section-title" }, "From Selection to Cinematic POV in 4 Steps")
        ),
        h("button", { className: "btn-primary btn-sm", onClick: onExplore }, "Start Now →")
      ),
      h(
        "div",
        { className: "steps-grid" },
        steps.map((s) =>
          h(
            "div",
            { className: "glass-card step-card", key: s.num },
            h("div", { className: "step-num" }, s.num),
            h("h3", { style: { fontSize: "1.2rem", marginBottom: "8px", color: "var(--text-primary)" } }, s.title),
            h("p", { style: { color: "var(--text-secondary)", fontSize: "0.92rem" } }, s.desc)
          )
        )
      )
    )
  );
}

const THEME_STORAGE_KEY = "thrillloop_theme_v1";

function loadInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage errors
  }
  return "dark";
}

export function App() {
  const saved = loadSquadState();
  const searchParams =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : null;
  const sharedParam = searchParams ? searchParams.get("adventure") : null;
  const shouldOpenShare = searchParams ? searchParams.get("share") === "1" : false;
  const sharedAdventure = sharedParam
    ? ADVENTURES.find((a) => a.id === sharedParam)
    : null;

  const [theme, setTheme] = useState(loadInitialTheme);
  const [view, setView] = useState(() => (sharedAdventure ? "details" : "landing"));
  const [selectedAdventure, setSelectedAdventure] = useState(
    () => sharedAdventure || ADVENTURES.find((a) => a.id === saved?.adventureId) || ADVENTURES[0]
  );
  const [squadName, setSquadName] = useState(saved?.squadName || "");
  const [members, setMembers] = useState(saved?.members || []);
  const [realPovAdventure, setRealPovAdventure] = useState(null);
  const [shareAdventure, setShareAdventure] = useState(
    () => (sharedAdventure && shouldOpenShare ? sharedAdventure : null)
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent("thrillloop:theme", { detail: { theme } }));
  }, [theme]);

  useEffect(() => {
    saveSquadState({
      adventureId: selectedAdventure?.id,
      squadName,
      members
    });
  }, [selectedAdventure, squadName, members]);

  const scrollToTop = () => window.scrollTo({ top: 0 });

  const handleNavigate = (nextView) => {
    setShareAdventure(null);
    setRealPovAdventure(null);
    setView(nextView);
    scrollToTop();
  };

  const handleLearnMore = (adv) => {
    setSelectedAdventure(adv);
    handleNavigate("details");
  };

  const handleExperience = (adv) => {
    setSelectedAdventure(adv);
    handleNavigate("squad");
  };

  const handleHowItWorks = () => {
    const el = document.getElementById("how-it-works");
    if (el) el.scrollIntoView();
  };

  return h(
    Fragment,
    null,
    h(ThreeCursor),
    h(Navbar, {
      currentView: view,
      onNavigate: handleNavigate,
      selectedAdventure,
      squadName,
      theme,
      onToggleTheme: () => setTheme((prev) => (prev === "dark" ? "light" : "dark"))
    }),
    view === "landing" &&
      h(
        Fragment,
        null,
        h(HeroSection, {
          onExplore: () => handleNavigate("explore"),
          onHowItWorks: handleHowItWorks
        }),
        h(AdventureSelection, {
          compact: true,
          onLearnMore: handleLearnMore,
          onExperience: handleExperience,
          onWatchRealPov: setRealPovAdventure,
          onShareTrip: setShareAdventure
        }),
        h(HowItWorksSection, { onExplore: () => handleNavigate("explore") })
      ),
    view === "explore" &&
      h(AdventureSelection, {
        compact: false,
        onLearnMore: handleLearnMore,
        onExperience: handleExperience,
        onWatchRealPov: setRealPovAdventure,
        onShareTrip: setShareAdventure
      }),
    view === "details" &&
      h(AdventureDetails, {
        adventure: selectedAdventure,
        onBack: () => handleNavigate("explore"),
        onCustomizeSquad: () => handleNavigate("squad"),
        onWatchRealPov: setRealPovAdventure,
        onShareTrip: setShareAdventure
      }),
    view === "squad" &&
      h(SquadBuilder, {
        adventure: selectedAdventure,
        squadName,
        onSquadNameChange: setSquadName,
        members,
        onMembersChange: setMembers,
        onBack: () => handleNavigate("details"),
        onGenerate: () => handleNavigate("player")
      }),
    view === "player" &&
      h(VideoGenerator, {
        adventure: selectedAdventure,
        squadName,
        members,
        onCustomizeSquad: () => handleNavigate("squad"),
        onViewInfo: () => handleNavigate("details"),
        onChooseAnother: () => handleNavigate("explore"),
        onWatchRealPov: setRealPovAdventure
      }),
    realPovAdventure &&
      h(RealPovModal, {
        adventure: realPovAdventure,
        onClose: () => setRealPovAdventure(null)
      }),
    shareAdventure &&
      h(ShareTripModal, {
        adventure: shareAdventure,
        onClose: () => setShareAdventure(null)
      }),
    h(Footer)
  );
}
