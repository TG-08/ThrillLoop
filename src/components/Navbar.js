import { h, Fragment, useState, useEffect } from "../utils/h.js";

function SunIcon() {
  return h(
    "svg",
    {
      width: 18,
      height: 18,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true"
    },
    h("circle", { cx: 12, cy: 12, r: 4 }),
    h("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })
  );
}

function MoonIcon() {
  return h(
    "svg",
    {
      width: 18,
      height: 18,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true"
    },
    h("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" })
  );
}

function MenuIcon({ open }) {
  if (open) {
    return h(
      "svg",
      {
        width: 20,
        height: 20,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2.2,
        strokeLinecap: "round",
        "aria-hidden": "true"
      },
      h("line", { x1: 18, y1: 6, x2: 6, y2: 18 }),
      h("line", { x1: 6, y1: 6, x2: 18, y2: 18 })
    );
  }
  return h(
    "svg",
    {
      width: 20,
      height: 20,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2.2,
      strokeLinecap: "round",
      "aria-hidden": "true"
    },
    h("line", { x1: 3, y1: 6, x2: 21, y2: 6 }),
    h("line", { x1: 3, y1: 12, x2: 21, y2: 12 }),
    h("line", { x1: 3, y1: 18, x2: 21, y2: 18 })
  );
}

export function Navbar({ currentView, onNavigate, selectedAdventure, squadName, theme = "dark", onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { id: "landing", label: "Home" },
    { id: "explore", label: "Adventures" },
    ...(selectedAdventure
      ? [
          { id: "details", label: "Info & Safety" },
          { id: "squad", label: "Squad Builder" }
        ]
      : [])
  ];

  const handleSelectNav = (nextView) => {
    setMenuOpen(false);
    onNavigate(nextView);
  };

  useEffect(() => {
    if (!menuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 960) setMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  const isLight = theme === "light";

  return h(
    Fragment,
    null,
    h(
      "header",
      { className: "navbar" },
      h(
        "div",
        { className: "container navbar-inner" },
        h(
          "button",
          {
            className: "brand-logo",
            onClick: () => handleSelectNav("landing"),
            "aria-label": "THRILLLOOP Home"
          },
          h("span", { className: "brand-mark" }, "TL"),
          h("span", null, "THRILL", h("span", { style: { color: "var(--accent-green)" } }, "LOOP"))
        ),
        h(
          "nav",
          { className: "nav-links", "aria-label": "Primary Navigation" },
          navItems.map((item) =>
            h(
              "button",
              {
                key: item.id,
                className: `nav-link ${currentView === item.id ? "active" : ""}`,
                onClick: () => handleSelectNav(item.id)
              },
              item.label
            )
          )
        ),
        h(
          "div",
          { className: "nav-actions-right" },
          squadName &&
            h("span", { className: "nav-pill" }, `Squad: ${squadName}`),
          onToggleTheme &&
            h(
              "button",
              {
                type: "button",
                className: "theme-toggle-btn",
                onClick: onToggleTheme,
                "aria-label": isLight ? "Switch to Dark Mode" : "Switch to Light Mode",
                title: isLight ? "Switch to Dark Mode" : "Switch to Light Mode",
                "aria-pressed": !isLight
              },
              isLight ? h(MoonIcon) : h(SunIcon)
            ),
          h(
            "button",
            {
              className: "btn-primary btn-sm nav-cta-desktop",
              onClick: () => handleSelectNav("explore")
            },
            "Explore Adventures"
          ),
          h(
            "button",
            {
              type: "button",
              className: "nav-mobile-toggle",
              onClick: () => setMenuOpen((o) => !o),
              "aria-expanded": menuOpen,
              "aria-controls": "mobile-nav-drawer",
              "aria-label": menuOpen ? "Close navigation menu" : "Open navigation menu"
            },
            h(MenuIcon, { open: menuOpen })
          )
        )
      )
    ),
    menuOpen &&
      h(
        "div",
        {
          className: "mobile-nav-backdrop",
          onClick: (e) => {
            if (e.target === e.currentTarget) setMenuOpen(false);
          }
        },
        h(
          "nav",
          {
            id: "mobile-nav-drawer",
            className: "mobile-nav-drawer",
            "aria-label": "Mobile Navigation"
          },
          navItems.map((item) =>
            h(
              "button",
              {
                key: item.id,
                type: "button",
                className: `mobile-nav-link ${currentView === item.id ? "active" : ""}`,
                onClick: () => handleSelectNav(item.id)
              },
              h("span", null, item.label),
              currentView === item.id && h("span", { style: { fontSize: "0.78rem" } }, "Active")
            )
          ),
          h(
            "div",
            { className: "mobile-nav-footer" },
            squadName &&
              h(
                "div",
                { className: "nav-pill", style: { display: "inline-flex", alignSelf: "flex-start" } },
                `Squad: ${squadName}`
              ),
            h(
              "button",
              {
                type: "button",
                className: "btn-primary",
                style: { width: "100%" },
                onClick: () => handleSelectNav("explore")
              },
              "Explore Adventures"
            )
          )
        )
      )
  );
}
