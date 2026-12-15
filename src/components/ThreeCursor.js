import { h, useEffect, useRef } from "../utils/h.js";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const COARSE_QUERY = "(pointer: coarse), (hover: none)";

function createExploreLabelTexture(THREE) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = "800 34px Outfit, Inter, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#E8E5DF";
  ctx.fillText("EXPLORE", canvas.width / 2, canvas.height / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function resolveCursorMode(target) {
  if (!target || typeof target.closest !== "function") return "default";
  if (target.closest("a, .nav-link, .brand-logo")) return "link";
  if (target.closest("button, [role='button'], input[type='submit'], .ctrl-btn, .tab-btn, .icon-btn")) {
    return "button";
  }
  if (target.closest(".adventure-card")) return "explore";
  return "default";
}

/**
 * Reusable Three.js-powered custom animated cursor tuned for the dark
 * cinematic adventure theme (#171B1B / #153D2D / #86AF99 / #E8E5DF).
 */
export function ThreeCursor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const THREE = window.THREE;
    const canvas = canvasRef.current;
    if (!THREE || !canvas) return;

    const reducedMql =
      typeof window.matchMedia === "function" ? window.matchMedia(REDUCED_QUERY) : null;
    const coarseMql =
      typeof window.matchMedia === "function" ? window.matchMedia(COARSE_QUERY) : null;

    let isReduced = Boolean(reducedMql?.matches);
    let isTouchOnly = Boolean(coarseMql?.matches);

    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });
    } catch {
      return;
    }

    let width = window.innerWidth || 1280;
    let height = window.innerHeight || 800;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(
      -width / 2,
      width / 2,
      height / 2,
      -height / 2,
      0.1,
      10
    );
    camera.position.z = 5;

    // 1. Center dot (#E8E5DF off-white with crisp contrast on #171B1B)
    const dotGeo = new THREE.CircleGeometry(3.3, 28);
    const dotMat = new THREE.MeshBasicMaterial({
      color: 0xe8e5df,
      transparent: true,
      opacity: 0
    });
    const dotMesh = new THREE.Mesh(dotGeo, dotMat);
    dotMesh.position.z = 2;
    scene.add(dotMesh);

    // 2. Trailing group (accent-green outer ring + clickable indicator + EXPLORE badge)
    const ringGroup = new THREE.Group();
    scene.add(ringGroup);

    const outerRingGeo = new THREE.RingGeometry(15.5, 17.0, 56);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0x86af99,
      transparent: true,
      opacity: 0
    });
    const outerRingMesh = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRingMesh.position.z = 1;
    ringGroup.add(outerRingMesh);

    const clickRingGeo = new THREE.RingGeometry(7.2, 8.8, 40);
    const clickRingMat = new THREE.MeshBasicMaterial({
      color: 0x86af99,
      transparent: true,
      opacity: 0
    });
    const clickRingMesh = new THREE.Mesh(clickRingGeo, clickRingMat);
    clickRingMesh.position.z = 1.2;
    ringGroup.add(clickRingMesh);

    // Explore badge fill (#153D2D forest green) + "EXPLORE" text (#E8E5DF)
    const exploreBgGeo = new THREE.CircleGeometry(34, 56);
    const exploreBgMat = new THREE.MeshBasicMaterial({
      color: 0x153d2d,
      transparent: true,
      opacity: 0
    });
    const exploreBgMesh = new THREE.Mesh(exploreBgGeo, exploreBgMat);
    exploreBgMesh.position.z = 1.4;
    ringGroup.add(exploreBgMesh);

    const exploreTex = createExploreLabelTexture(THREE);
    const exploreTextGeo = new THREE.PlaneGeometry(62, 23);
    const exploreTextMat = new THREE.MeshBasicMaterial({
      map: exploreTex,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    const exploreTextMesh = new THREE.Mesh(exploreTextGeo, exploreTextMat);
    exploreTextMesh.position.z = 1.8;
    ringGroup.add(exploreTextMesh);

    let visible = false;
    let mode = "default";
    let targetX = width / 2;
    let targetY = height / 2;
    let dotX = targetX;
    let dotY = targetY;
    let ringX = targetX;
    let ringY = targetY;

    let dotScale = 1;
    let ringScale = 1;
    let dotAlpha = 0;
    let ringAlpha = 0;
    let clickRingAlpha = 0;
    let exploreAlpha = 0;
    let clickImpulse = 0;
    let rafId = null;
    let lastTime = performance.now();

    const syncNativeCursorClass = (active) => {
      if (active) {
        document.documentElement.classList.add("custom-cursor-active");
      } else {
        document.documentElement.classList.remove("custom-cursor-active");
      }
    };

    const clearCanvas = () => {
      syncNativeCursorClass(false);
      if (renderer) renderer.clear();
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId !== null || isReduced || isTouchOnly || document.hidden) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const hideCursor = () => {
      visible = false;
      mode = "default";
      const syncCursorPalette = () => {
      const isLight = document.documentElement.dataset.theme === "light";
      dotMat.color.setHex(isLight ? 0x1b4332 : 0xe8e5df);
      outerRingMat.color.setHex(isLight ? 0x143526 : 0x86af99);
      clickRingMat.color.setHex(isLight ? 0x1b4332 : 0x86af99);
      exploreBgMat.color.setHex(isLight ? 0x1b4332 : 0x153d2d);
    };
    syncCursorPalette();

    const onThemeChange = () => syncCursorPalette();

    canvas.dataset.mode = "hidden";
      dotAlpha = 0;
      ringAlpha = 0;
      clickRingAlpha = 0;
      exploreAlpha = 0;
      dotMat.opacity = 0;
      outerRingMat.opacity = 0;
      clickRingMat.opacity = 0;
      exploreBgMat.opacity = 0;
      exploreTextMat.opacity = 0;
      stopLoop();
      clearCanvas();
    };

    const tick = (now) => {
      if (isReduced || isTouchOnly || document.hidden || !visible) {
        hideCursor();
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const lerp = THREE.MathUtils.lerp;
      const dotFollow = 1 - Math.exp(-38 * dt);
      const ringFollow = 1 - Math.exp(-13 * dt);
      const stateLerp = 1 - Math.exp(-14 * dt);

      dotX = lerp(dotX, targetX, dotFollow);
      dotY = lerp(dotY, targetY, dotFollow);
      ringX = lerp(ringX, targetX, ringFollow);
      ringY = lerp(ringY, targetY, ringFollow);

      clickImpulse = lerp(clickImpulse, 0, 1 - Math.exp(-18 * dt));

      let goalDotScale = 1;
      let goalRingScale = 1;
      let goalDotAlpha = 0.95;
      let goalRingAlpha = 0.78;
      let goalClickRingAlpha = 0;
      let goalExploreAlpha = 0;

      if (mode === "explore") {
        goalDotScale = 0.5;
        goalDotAlpha = 0;
        goalRingScale = 2.15;
        goalRingAlpha = 0.92;
        goalExploreAlpha = 1;
      } else if (mode === "button") {
        goalDotScale = 1.45;
        goalRingScale = 0.85;
        goalRingAlpha = 0.95;
        goalClickRingAlpha = 0.85;
      } else if (mode === "link") {
        goalDotScale = 0.85;
        goalRingScale = 1.42;
        goalRingAlpha = 0.88;
      }

      dotScale = lerp(dotScale, goalDotScale + clickImpulse * 0.35, stateLerp);
      ringScale = lerp(ringScale, goalRingScale + clickImpulse * 0.65, stateLerp);
      dotAlpha = lerp(dotAlpha, goalDotAlpha, stateLerp);
      ringAlpha = lerp(ringAlpha, goalRingAlpha, stateLerp);
      clickRingAlpha = lerp(clickRingAlpha, goalClickRingAlpha, stateLerp);
      exploreAlpha = lerp(exploreAlpha, goalExploreAlpha, stateLerp);

      dotMesh.position.x = dotX - width / 2;
      dotMesh.position.y = height / 2 - dotY;
      dotMesh.scale.setScalar(Math.max(0.01, dotScale));
      dotMat.opacity = dotAlpha;

      ringGroup.position.x = ringX - width / 2;
      ringGroup.position.y = height / 2 - ringY;
      outerRingMesh.scale.setScalar(Math.max(0.01, ringScale));
      outerRingMat.opacity = ringAlpha;

      clickRingMesh.scale.setScalar(Math.max(0.01, ringScale * 1.15));
      clickRingMat.opacity = clickRingAlpha;

      const badgeScale = 0.65 + exploreAlpha * 0.35 + clickImpulse * 0.25;
      exploreBgMesh.scale.setScalar(badgeScale);
      exploreBgMat.opacity = exploreAlpha * 0.95;
      exploreTextMesh.scale.setScalar(badgeScale);
      exploreTextMat.opacity = exploreAlpha;

      renderer.render(scene, camera);

      const settled =
        Math.abs(targetX - ringX) < 0.08 &&
        Math.abs(targetY - ringY) < 0.08 &&
        Math.abs(targetX - dotX) < 0.08 &&
        Math.abs(targetY - dotY) < 0.08 &&
        Math.abs(clickImpulse) < 0.005 &&
        Math.abs(ringScale - goalRingScale) < 0.004 &&
        Math.abs(exploreAlpha - goalExploreAlpha) < 0.005;

      if (settled) {
        stopLoop();
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e) => {
      if (isReduced || isTouchOnly || e.pointerType === "touch") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        dotX = targetX;
        dotY = targetY;
        ringX = targetX;
        ringY = targetY;
        syncNativeCursorClass(true);
      }
      mode = resolveCursorMode(e.target);
      canvas.dataset.mode = mode;
      startLoop();
    };

    const onPointerDown = (e) => {
      if (isReduced || isTouchOnly || e.pointerType === "touch") return;
      clickImpulse = -0.26;
      startLoop();
    };

    const onPointerUp = (e) => {
      if (isReduced || isTouchOnly || e.pointerType === "touch") return;
      clickImpulse = 0.1;
      startLoop();
    };

    const onTouchStart = () => {
      isTouchOnly = true;
      hideCursor();
    };

    const onMouseLeave = () => hideCursor();
    const onVisibilityChange = () => {
      if (document.hidden) hideCursor();
    };

    const onResize = () => {
      width = window.innerWidth || 1280;
      height = window.innerHeight || 800;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
      if (visible) startLoop();
    };

    const onReducedChange = (e) => {
      isReduced = Boolean(e.matches);
      if (isReduced) hideCursor();
    };

    const onCoarseChange = (e) => {
      isTouchOnly = Boolean(e.matches);
      if (isTouchOnly) hideCursor();
    };

    const syncCursorPalette = () => {
      const isLight = document.documentElement.dataset.theme === "light";
      dotMat.color.setHex(isLight ? 0x1b4332 : 0xe8e5df);
      outerRingMat.color.setHex(isLight ? 0x143526 : 0x86af99);
      clickRingMat.color.setHex(isLight ? 0x1b4332 : 0x86af99);
      exploreBgMat.color.setHex(isLight ? 0x1b4332 : 0x153d2d);
    };
    syncCursorPalette();

    const onThemeChange = () => syncCursorPalette();

    canvas.dataset.mode = "hidden";

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("blur", onMouseLeave, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("thrillloop:theme", onThemeChange);

    if (reducedMql?.addEventListener) reducedMql.addEventListener("change", onReducedChange);
    else if (reducedMql?.addListener) reducedMql.addListener(onReducedChange);

    if (coarseMql?.addEventListener) coarseMql.addEventListener("change", onCoarseChange);
    else if (coarseMql?.addListener) coarseMql.addListener(onCoarseChange);

    return () => {
      stopLoop();
      syncNativeCursorClass(false);

      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("blur", onMouseLeave);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("thrillloop:theme", onThemeChange);

      if (reducedMql?.removeEventListener) reducedMql.removeEventListener("change", onReducedChange);
      else if (reducedMql?.removeListener) reducedMql.removeListener(onReducedChange);

      if (coarseMql?.removeEventListener) coarseMql.removeEventListener("change", onCoarseChange);
      else if (coarseMql?.removeListener) coarseMql.removeListener(onCoarseChange);

      dotGeo.dispose();
      dotMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      clickRingGeo.dispose();
      clickRingMat.dispose();
      exploreBgGeo.dispose();
      exploreBgMat.dispose();
      exploreTextGeo.dispose();
      exploreTextMat.dispose();
      exploreTex.dispose();
      renderer.dispose();
    };
  }, []);

  return h("canvas", {
    ref: canvasRef,
    className: "three-cursor-canvas",
    "aria-hidden": "true"
  });
}
