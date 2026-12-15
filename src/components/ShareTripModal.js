import { h, useEffect, useMemo, useRef, useState } from "../utils/h.js";
import {
  buildAdventureSharePayload,
  generateAdventureShareCard
} from "../utils/shareCardGenerator.js";

function fallbackCopyText(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

export function ShareTripModal({ adventure, onClose }) {
  const [cardState, setCardState] = useState({
    loading: true,
    error: "",
    data: null
  });
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const objectUrlRef = useRef(null);

  const payload = useMemo(
    () => (adventure ? buildAdventureSharePayload(adventure) : null),
    [adventure]
  );

  useEffect(() => {
    if (!adventure) return undefined;
    let cancelled = false;
    setCardState({ loading: true, error: "", data: null });
    setCopied(false);
    setStatusMsg("");

    generateAdventureShareCard(adventure)
      .then((res) => {
        if (cancelled) {
          URL.revokeObjectURL(res.objectUrl);
          return;
        }
        if (objectUrlRef.current) {
          URL.revokeObjectURL(objectUrlRef.current);
        }
        objectUrlRef.current = res.objectUrl;
        setCardState({ loading: false, error: "", data: res });
      })
      .catch(() => {
        if (cancelled) return;
        setCardState({
          loading: false,
          error: "Poster image could not be rendered; link sharing remains ready.",
          data: null
        });
      });

    return () => {
      cancelled = true;
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, [adventure]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  if (!adventure || !payload) return null;

  const handleCopyLink = async () => {
    let ok = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(payload.shareUrl);
        ok = true;
      } catch {
        ok = fallbackCopyText(payload.shareUrl);
      }
    } else {
      ok = fallbackCopyText(payload.shareUrl);
    }
    if (ok) {
      setCopied(true);
      setStatusMsg("Adventure link copied to clipboard.");
      setTimeout(() => setCopied(false), 2400);
    } else {
      setStatusMsg("Could not copy automatically. Please copy the URL manually.");
    }
  };

  const handleDownloadPng = () => {
    const data = cardState.data;
    if (!data || !data.objectUrl || !data.blob || data.blob.size < 1024) {
      setStatusMsg("Share card PNG is not ready yet.");
      return;
    }
    const link = document.createElement("a");
    link.href = data.objectUrl;
    link.download = data.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setStatusMsg(`Saved ${data.fileName}`);
  };

  const handleWhatsAppShare = () => {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(payload.whatsappText)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    setStatusMsg("Opened WhatsApp with your adventure invitation and link.");
  };

  const handleNativeShare = async () => {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
      await handleCopyLink();
      setStatusMsg("Native device sharing is unavailable in this browser — link copied instead.");
      return;
    }

    const data = cardState.data;
    const validBlob = data && data.blob && data.blob.size >= 1024;
    let file = null;
    if (validBlob && typeof File === "function") {
      try {
        file = new File([data.blob], data.fileName, { type: "image/png" });
      } catch {
        file = null;
      }
    }

    const canShareFiles =
      Boolean(file) &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] });

    try {
      if (canShareFiles) {
        await navigator.share({
          title: payload.title,
          text: payload.text,
          url: payload.shareUrl,
          files: [file]
        });
        setStatusMsg("Shared poster image, invitation, and link.");
      } else {
        await navigator.share({
          title: payload.title,
          text: payload.text,
          url: payload.shareUrl
        });
        setStatusMsg("Shared adventure link and invitation.");
      }
    } catch (err) {
      if (err && err.name === "AbortError") return;
      // Fallback to text+URL share if file sharing was rejected at runtime
      if (canShareFiles) {
        try {
          await navigator.share({
            title: payload.title,
            text: payload.text,
            url: payload.shareUrl
          });
          setStatusMsg("Shared adventure link and invitation.");
          return;
        } catch (err2) {
          if (err2 && err2.name === "AbortError") return;
        }
      }
      await handleCopyLink();
      setStatusMsg("Native share could not complete — link copied instead.");
    }
  };

  const nativeSupported = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return h(
    "div",
    {
      className: "share-modal-backdrop",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": `Share ${adventure.name}`,
      onClick: onClose
    },
    h(
      "div",
      {
        className: "share-modal-panel",
        onClick: (e) => e.stopPropagation()
      },
      h(
        "div",
        { className: "share-modal-header" },
        h(
          "div",
          null,
          h("div", { className: "section-kicker", style: { marginBottom: "4px" } }, "SHARE TRIP POSTER"),
          h("h2", { style: { fontSize: "1.45rem" } }, `Invite Your Squad to ${adventure.name}`)
        ),
        h(
          "button",
          {
            type: "button",
            className: "ctrl-btn",
            onClick: onClose,
            "aria-label": "Close share dialog"
          },
          "✕ Close"
        )
      ),
      h(
        "div",
        { className: "share-modal-grid" },
        // Left: Poster preview
        h(
          "div",
          { className: "share-poster-col" },
          cardState.loading &&
            h(
              "div",
              { className: "share-poster-placeholder" },
              h("span", { className: "pill-thrill" }, "GENERATING POSTER"),
              h("p", { style: { color: "#AAA79F", fontSize: "0.9rem", marginTop: "12px" } }, `Rendering ${adventure.name} 1080×1350 PNG...`)
            ),
          !cardState.loading &&
            cardState.data &&
            h("img", {
              src: cardState.data.objectUrl,
              alt: `${adventure.name} shareable travel poster`,
              className: "share-poster-img"
            }),
          !cardState.loading &&
            !cardState.data &&
            h(
              "div",
              { className: "share-poster-fallback" },
              h("video", {
                src: adventure.videoSrc,
                autoPlay: true,
                loop: true,
                muted: true,
                playsInline: true,
                className: "share-poster-fallback-bg"
              }),
              h("div", { className: "share-poster-fallback-overlay" }),
              h(
                "div",
                { className: "share-poster-fallback-content" },
                h("div", { className: "pill-thrill", style: { alignSelf: "flex-start" } }, "THRILLLOOP"),
                h(
                  "div",
                  null,
                  h("h3", { style: { fontSize: "1.6rem", textTransform: "uppercase" } }, adventure.name),
                  h("p", { style: { color: "#86AF99", fontWeight: 700, marginTop: "4px" } }, `"${adventure.tagline}"`),
                  h("p", { style: { color: "#E8E5DF", fontSize: "0.86rem", marginTop: "10px" } }, "Who's joining you for this adventure?"),
                  h("p", { style: { color: "#858780", fontSize: "0.75rem", marginTop: "8px" } }, payload.displayUrl)
                )
              )
            )
        ),
        // Right: Share options & message details
        h(
          "div",
          { className: "share-actions-col" },
          h(
            "div",
            { className: "share-message-card" },
            h("div", { className: "share-field-label" }, "INVITATION PREVIEW"),
            h("p", { style: { color: "#E8E5DF", fontWeight: 700, fontSize: "1rem" } }, adventure.name.toUpperCase()),
            h("p", { style: { color: "#86AF99", fontSize: "0.9rem", marginTop: "4px" } }, `"${adventure.tagline}"`),
            h("p", { style: { color: "#AAA79F", fontSize: "0.88rem", marginTop: "8px" } }, "Who's joining you for this adventure?"),
            h("div", { className: "share-url-pill" }, payload.shareUrl)
          ),
          h(
            "div",
            { className: "share-btn-stack" },
            h(
              "button",
              {
                type: "button",
                className: "btn-primary",
                onClick: handleWhatsAppShare
              },
              "Share via WhatsApp"
            ),
            h(
              "button",
              {
                type: "button",
                className: "btn-secondary",
                onClick: handleNativeShare
              },
              nativeSupported ? "Share with Device (Poster & Link)" : "Share / Copy Invite"
            ),
            h(
              "div",
              { className: "share-btn-row" },
              h(
                "button",
                {
                  type: "button",
                  className: "btn-secondary btn-sm",
                  onClick: handleCopyLink
                },
                copied ? "✓ Link Copied" : "Copy Link"
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "btn-secondary btn-sm",
                  disabled: !cardState.data,
                  onClick: handleDownloadPng
                },
                "Download PNG Card"
              )
            )
          ),
          h(
            "p",
            { className: "share-hint" },
            "WhatsApp shares your invitation message and adventure URL. To attach the poster image directly, use Share with Device on supported browsers or Download PNG Card."
          ),
          (statusMsg || cardState.error) &&
            h(
              "div",
              { className: "share-status-banner" },
              statusMsg || cardState.error
            )
        )
      )
    )
  );
}
