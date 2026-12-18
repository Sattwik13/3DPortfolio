import { useEffect, useRef, useState, type ReactNode } from "react";
import { createTopDockController } from "./shaders/animated-top-dock/topDockController";
import { Scene } from "./Scene";
import "./shaders/threeui.css";

const FRAME_COUNT = 192;
const FRAME_DIR = "Rotate_picture_and_zoom_in_ae6faa14-png-frames";
const SCROLL_DAMPING = 7.8;
const CONCURRENCY = 6;

const PROFILE_LINKS = {
  github: "https://github.com/Sattwik13",
  linkedin: "https://www.linkedin.com/in/sattwik-manna-bba0341bb/",
  leetcode: "https://leetcode.com/u/sattwikmanna6359/",
} as const;

type NavDockItem = {
  id: string;
  href: string;
  label: string;
  icon: ReactNode;
};

const HEADER_DOCK_ITEMS: readonly NavDockItem[] = [
  {
    id: "hero",
    href: "#hero",
    label: "Home",
    icon: (
      <>
        <path d="M2.5 7.4 8 2.6l5.5 4.8" />
        <path d="M4.2 6.5V13.4h7.6V6.5" />
      </>
    ),
  },
  {
    id: "about",
    href: "#about",
    label: "About",
    icon: (
      <>
        <circle cx="8" cy="5.2" r="2.4" />
        <path d="M3.2 13.6c.7-2.6 2.6-3.9 4.8-3.9s4.1 1.3 4.8 3.9" />
      </>
    ),
  },
  {
    id: "services",
    href: "#services",
    label: "Services",
    icon: (
      <>
        <path d="M8 1.9 14.1 5v6L8 14.1 1.9 11V5z" />
        <path d="M1.9 5 8 8.1 14.1 5M8 8.1v6" />
      </>
    ),
  },
  {
    id: "experience",
    href: "#experience",
    label: "Experience",
    icon: (
      <>
        <rect x="2.2" y="4.5" width="11.6" height="9" rx="1.6" />
        <path d="M5.6 4.5V3.1a1 1 0 0 1 1-1h2.8a1 1 0 0 1 1 1v1.4" />
      </>
    ),
  },
  {
    id: "projects",
    href: "#projects",
    label: "Projects",
    icon: (
      <>
        <rect x="2.2" y="2.2" width="4.8" height="4.8" rx="1" />
        <rect x="9" y="2.2" width="4.8" height="4.8" rx="1" />
        <rect x="2.2" y="9" width="4.8" height="4.8" rx="1" />
        <rect x="9" y="9" width="4.8" height="4.8" rx="1" />
      </>
    ),
  },
  {
    id: "skills",
    href: "#skills",
    label: "Skills",
    icon: (
      <>
        <path d="M5.3 4.5 2.1 8l3.2 3.5" />
        <path d="M10.7 4.5 13.9 8l-3.2 3.5" />
        <path d="m9.2 3.2-2.4 9.6" />
      </>
    ),
  },
  {
    id: "education",
    href: "#education",
    label: "Educations",
    icon: (
      <>
        <path d="M1.6 6.2 8 3.2l6.4 3L8 9.2 1.6 6.2z" />
        <path d="M4.2 7.5v3.3c0 1.1 1.7 2 3.8 2s3.8-.9 3.8-2V7.5" />
        <path d="M14.4 6.2v4.3" />
      </>
    ),
  },
];

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function framePath(index: number) {
  const num = String(index + 1).padStart(3, "0");
  return `/${FRAME_DIR}/ezgif-frame-${num}.png`;
}

function formatIST(date: Date) {
  const datePart = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
  const timePart = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);
  return `${datePart} · IST ${timePart.toUpperCase()} `;
}

function LiveIstClock() {
  const [istTime, setIstTime] = useState(() => formatIST(new Date()));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIstTime(formatIST(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return <span>{istTime}</span>;
}

type SkillCategory =
  | "all"
  | "languages"
  | "backend"
  | "frontend"
  | "databases"
  | "devops"
  | "ai-model"
  | "craft"
  | "os"
  | "office";

const SKILL_FILTERS: readonly { id: SkillCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "languages", label: "Languages" },
  { id: "backend", label: "Backend & AI" },
  { id: "frontend", label: "Frontend" },
  { id: "databases", label: "Databases & Tools" },
  { id: "devops", label: "DevOps" },
  { id: "ai-model", label: "AI Model" },
  { id: "craft", label: "AI Craft" },
  { id: "os", label: "Operating System" },
  { id: "office", label: "MS Office" },
];

export default function App() {
  const stageBgFillRef = useRef<HTMLDivElement>(null);
  const stageShellRef = useRef<HTMLDivElement>(null);
  const stage3dRef = useRef<HTMLDivElement>(null);
  const stageScrimRef = useRef<HTMLDivElement>(null);
  const dimensionalStageRef = useRef<HTMLDivElement>(null);
  const dimensionalFrameRef = useRef<HTMLDivElement>(null);
  const darkShowcaseRef = useRef<HTMLDivElement>(null);
  const seqCanvasRef = useRef<HTMLCanvasElement>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement>(null);
  const scrollContentRef = useRef<HTMLElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const heroTopRef = useRef<HTMLDivElement>(null);
  const dockNavRef = useRef<HTMLElement>(null);
  const loaderPillRef = useRef<HTMLDivElement>(null);
  const loaderTextRef = useRef<HTMLSpanElement>(null);

  const [activeSection, setActiveSection] = useState("hero");
  const [skillFilter, setSkillFilter] = useState<SkillCategory>("all");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formSubject, setFormSubject] = useState("Project Collaboration");
  const [formMessage, setFormMessage] = useState("");
  const [formSent, setFormSent] = useState(false);

  const scrollCtrlRef = useRef<{
    scrollTo: (selector: string) => void;
    updateBounds: () => void;
  } | null>(null);

  // ThreeUI Command Bar proximity spring controller on main header dock
  useEffect(() => {
    const dockEl = dockNavRef.current;
    if (!dockEl) return undefined;
    return createTopDockController(dockEl, () => ({
      proximity: 122,
      spring: 0.19,
      damping: 0.7,
      widthGrowth: 17,
      heightGrowth: 16,
      drop: 3.5,
      axis: "x",
      distribute: false,
      lockTrack: true,
    }));
  }, []);

  useEffect(() => {
    const stageBgFill = stageBgFillRef.current;
    const stageShell = stageShellRef.current;
    const stage3d = stage3dRef.current;
    const stageScrim = stageScrimRef.current;
    const dimensionalStage = dimensionalStageRef.current;
    const dimensionalFrame = dimensionalFrameRef.current;
    const darkShowcase = darkShowcaseRef.current;
    const seqCanvas = seqCanvasRef.current;
    const particleCanvas = particleCanvasRef.current;
    const scrollContent = scrollContentRef.current;
    const heroSection = heroSectionRef.current;
    if (!stageShell || !seqCanvas || !particleCanvas || !scrollContent) return;

    const seqCtx = seqCanvas.getContext("2d", { alpha: false });
    const particleCtx = particleCanvas.getContext("2d");
    if (!seqCtx || !particleCtx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames: (HTMLImageElement | undefined)[] = new Array(FRAME_COUNT);
    const loaded = new Array<boolean>(FRAME_COUNT).fill(false);
    let loadedCount = 0;

    let maxScroll = 0;
    let targetY = 0;
    let currentY = 0;
    let scrollVelocity = 0;
    let lastTime = 0;
    let lastRenderedKey = "";
    let rafId = 0;
    let cancelled = false;

    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let touchLastY = 0;
    let touchActive = false;
    let touchVelocity = 0;
    let transitionIntensity = 0;
    let transitionTarget = 0;

    let lastActiveId = "hero";
    let lastAppliedY = -1;
    let lastPointerApplyX = 999;
    let lastPointerApplyY = 999;
    let particlesCleared = false;
    let cachedVh = window.innerHeight;
    let cachedVw = window.innerWidth;
    let cachedDarkOffsetTop = cachedVh;
    let cachedArch = {
      archTop: 270,
      sideInset: 0,
      archWidth: 540,
      archHeight: 400,
      radius: 280,
    };

    const sections = Array.from(scrollContent.querySelectorAll<HTMLElement>("[data-section]"));
    const reveals = Array.from(scrollContent.querySelectorAll<HTMLElement>(".reveal"));
    let cachedSectionTops: { id: string; top: number }[] = [];
    let cachedRevealEntries: { el: HTMLElement; top: number; shown: boolean }[] = [];

    const particles: {
      x: number;
      y: number;
      z: number;
      r: number;
      vx: number;
      vy: number;
      color: string;
      alpha: number;
    }[] = [];

    const initParticles = () => {
      particles.length = 0;
      const w = particleCanvas.width || window.innerWidth;
      const h = particleCanvas.height || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      for (let i = 0; i < 32; i += 1) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          z: 0.35 + Math.random() * 1.35,
          r: (0.9 + Math.random() * 2) * dpr,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -0.14 - Math.random() * 0.32,
          color: i % 2 === 0 ? "253, 133, 58" : "244, 63, 158",
          alpha: 0.16 + Math.random() * 0.42,
        });
      }
    };

    const computeOffsetTop = (el: HTMLElement) => {
      let top = 0;
      let node: HTMLElement | null = el;
      while (node && node !== scrollContent) {
        top += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      return top;
    };

    const updateBounds = () => {
      cachedVw = window.innerWidth;
      cachedVh = window.innerHeight;
      maxScroll = Math.max(0, scrollContent.scrollHeight - cachedVh);
      targetY = clamp(targetY, 0, maxScroll);
      currentY = clamp(currentY, 0, maxScroll);

      const heroTopHeight = heroTopRef.current ? heroTopRef.current.offsetHeight : 140;
      const minTop = cachedVw <= 768 ? 225 : 270;
      const headlineBottom = Math.max(minTop, heroTopHeight + 116);
      const archTop = clamp(headlineBottom, 210, cachedVh * 0.45);
      const archWidth = Math.min(cachedVw <= 768 ? cachedVw * 0.88 : 540, cachedVw * 0.86);
      const sideInset = Math.max(0, (cachedVw - archWidth) * 0.5);
      const archHeight = Math.max(240, cachedVh - archTop);
      const radius = Math.round(archWidth * 0.52);
      cachedArch = { archTop, sideInset, archWidth, archHeight, radius };

      if (darkShowcase) {
        cachedDarkOffsetTop = computeOffsetTop(darkShowcase);
      }
      cachedSectionTops = sections.map((sec) => ({
        id: sec.dataset.section || "hero",
        top: computeOffsetTop(sec),
      }));
      cachedRevealEntries = reveals.map((el) => ({
        el,
        top: computeOffsetTop(el),
        shown: el.classList.contains("is-visible"),
      }));
      lastAppliedY = -1;
    };

    const resizeCanvases = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const width = Math.max(1, Math.round(vw * dpr));
      const height = Math.max(1, Math.round(vh * dpr));

      if (seqCanvas.width !== width || seqCanvas.height !== height) {
        seqCanvas.width = width;
        seqCanvas.height = height;
        seqCtx.imageSmoothingEnabled = true;
        seqCtx.imageSmoothingQuality = "medium";
        lastRenderedKey = "";
      }

      if (particleCanvas.width !== width || particleCanvas.height !== height) {
        particleCanvas.width = width;
        particleCanvas.height = height;
        initParticles();
      }

      updateBounds();
    };

    const findNearestLoaded = (targetIndex: number) => {
      if (loaded[targetIndex]) return targetIndex;
      for (let offset = 1; offset < FRAME_COUNT; offset += 1) {
        const forward = targetIndex + offset;
        if (forward < FRAME_COUNT && loaded[forward]) return forward;
        const backward = targetIndex - offset;
        if (backward >= 0 && loaded[backward]) return backward;
      }
      return -1;
    };

    const drawFrameBox = (img: HTMLImageElement, alpha: number, expandT: number) => {
      const cw = seqCanvas.width;
      const ch = seqCanvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      if (!iw || !ih) return;

      const dpr = cw / Math.max(1, cachedVw);
      const { archTop, archWidth, archHeight } = cachedArch;

      const archWpx = archWidth * dpr;
      const archHpx = archHeight * dpr;
      const archTopPx = archTop * dpr;
      const archScale = Math.max(archWpx / iw, archHpx / ih) * 1.04;
      const aDrawW = iw * archScale;
      const aDrawH = ih * archScale;
      const aDrawX = (cw - aDrawW) * 0.5;
      const aDrawY = archTopPx - aDrawH * 0.02;

      const fullScale = Math.max(cw / iw, ch / ih);
      const fDrawW = iw * fullScale;
      const fDrawH = ih * fullScale;
      const fDrawX = (cw - fDrawW) * 0.5;
      const fDrawY = (ch - fDrawH) * 0.5;

      seqCtx.globalAlpha = alpha;
      seqCtx.drawImage(
        img,
        lerp(aDrawX, fDrawX, expandT),
        lerp(aDrawY, fDrawY, expandT),
        lerp(aDrawW, fDrawW, expandT),
        lerp(aDrawH, fDrawH, expandT),
      );
    };

    const updateStageShell = (photoProgress: number, transitionT: number, bgMix: number) => {
      const expandT = smoothstep(0.0, 0.42, photoProgress);
      const { archTop, sideInset, radius } = cachedArch;

      const top = lerp(archTop, 0, expandT);
      const side = lerp(sideInset, 0, expandT);
      const rad = lerp(radius, 0, expandT);

      const photoOpacity = 1 - smoothstep(0.18, 0.94, transitionT);
      const photoBlur = transitionT > 0.05 && transitionT < 0.96 ? smoothstep(0.08, 0.92, transitionT) * 12 : 0;
      const visible = photoOpacity > 0.005;

      stageShell.style.visibility = visible ? "visible" : "hidden";
      stageShell.style.opacity = photoOpacity.toFixed(3);
      stageShell.style.filter = photoBlur > 0.15 ? `blur(${photoBlur.toFixed(1)}px)` : "none";
      stageShell.style.clipPath = `inset(${top.toFixed(1)}px ${side.toFixed(1)}px 0px ${side.toFixed(1)}px round ${rad.toFixed(1)}px ${rad.toFixed(1)}px 0px 0px)`;

      if (stageBgFill) {
        const r = Math.round(lerp(255, 5, bgMix));
        const g = Math.round(lerp(255, 6, bgMix));
        const b = Math.round(lerp(255, 8, bgMix));
        stageBgFill.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
      }
      if (stageScrim) {
        stageScrim.style.opacity = (expandT * 0.55).toFixed(3);
      }
      return expandT;
    };

    const renderFrame = (progress: number, expandT: number) => {
      const exact = progress * (FRAME_COUNT - 1);
      const indexA = Math.floor(exact);
      const indexB = Math.min(indexA + 1, FRAME_COUNT - 1);
      const frac = exact - indexA;

      const hasPair =
        !prefersReducedMotion &&
        indexA !== indexB &&
        loaded[indexA] &&
        loaded[indexB] &&
        frac > 0.01 &&
        frac < 0.99;

      const primaryIndex = hasPair ? indexA : findNearestLoaded(Math.round(exact));
      if (primaryIndex === -1) return;

      const primaryImg = frames[primaryIndex];
      if (!primaryImg) return;

      const renderKey = `${hasPair ? `${indexA}-${indexB}-${Math.round(frac * 100)}` : primaryIndex}|${Math.round(expandT * 200)}`;
      if (renderKey === lastRenderedKey) return;
      lastRenderedKey = renderKey;

      seqCtx.fillStyle = "#08070c";
      seqCtx.globalAlpha = 1;
      seqCtx.fillRect(0, 0, seqCanvas.width, seqCanvas.height);

      drawFrameBox(primaryImg, 1, expandT);
      if (hasPair && frames[indexB]) {
        drawFrameBox(frames[indexB]!, frac, expandT);
        seqCtx.globalAlpha = 1;
      }
    };

    const syncUIWithScroll = () => {
      const thresholdY = currentY + cachedVh * 0.9;
      for (const entry of cachedRevealEntries) {
        if (entry.shown) continue;
        if (entry.top < thresholdY) {
          entry.shown = true;
          entry.el.classList.add("is-visible");
        }
      }

      let nextId = "hero";
      const probeY = currentY + cachedVh * 0.38;
      for (const sec of cachedSectionTops) {
        if (sec.top <= probeY) {
          nextId = sec.id;
        }
      }
      if (nextId !== lastActiveId) {
        lastActiveId = nextId;
        setActiveSection(nextId);
      }
    };

    const animate = (now: number) => {
      if (cancelled) return;
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!touchActive && Math.abs(touchVelocity) > 0.2) {
        targetY = clamp(targetY + touchVelocity, 0, maxScroll);
        touchVelocity *= Math.pow(0.92, dt * 60);
      } else if (!touchActive) {
        touchVelocity = 0;
      }

      const prevY = currentY;
      const diff = targetY - currentY;
      if (prefersReducedMotion || Math.abs(diff) < 0.15) {
        currentY = targetY;
      } else {
        currentY += diff * (1 - Math.exp(-SCROLL_DAMPING * dt));
      }

      const scrollChanged = Math.abs(currentY - lastAppliedY) > 0.05;
      scrollVelocity = (currentY - prevY) / Math.max(dt, 0.001);

      const vh = cachedVh;
      const heroSpan = Math.max(vh, cachedDarkOffsetTop);
      const photoProgress = clamp(currentY / heroSpan, 0, 1);
      const darkTop = cachedDarkOffsetTop - currentY;

      const transitionT = smoothstep(vh, vh * 0.04, darkTop);
      const bgMix = smoothstep(vh * 0.96, vh * 0.14, darkTop);

      const prevIntensity = transitionIntensity;
      transitionIntensity += (transitionTarget - transitionIntensity) * (1 - Math.exp(-8 * dt));
      const transitionMoving = Math.abs(transitionIntensity - prevIntensity) > 0.001;

      if (scrollChanged || transitionMoving || lastRenderedKey === "") {
        lastAppliedY = currentY;
        scrollContent.style.transform = `translate3d(0, ${(-currentY).toFixed(2)}px, 0)`;

        const expandT = updateStageShell(photoProgress, transitionT, bgMix);
        if (transitionT < 0.96) {
          renderFrame(photoProgress, expandT);
        }

        if (heroSection && !prefersReducedMotion) {
          const heroFade = 1 - smoothstep(0.05, 0.85, transitionT);
          const heroBlur = transitionT > 0.04 && transitionT < 0.96 ? smoothstep(0.05, 0.85, transitionT) * 10 : 0;
          const heroScale = lerp(1, 0.96, transitionT);
          heroSection.style.visibility = heroFade > 0.01 ? "visible" : "hidden";
          heroSection.style.opacity = heroFade.toFixed(3);
          heroSection.style.filter = heroBlur > 0.15 ? `blur(${heroBlur.toFixed(1)}px)` : "none";
          heroSection.style.transform = transitionT > 0.005 ? `scale(${heroScale.toFixed(4)})` : "none";
        }

        if (dimensionalStage && darkShowcase) {
          const clipTop = clamp(darkTop - lerp(40, 0, transitionT), 0, vh);
          const dimOpacity = smoothstep(0.04, 0.88, transitionT);
          const cornerRadius = lerp(36, 0, smoothstep(0.35, 0.95, transitionT));

          dimensionalStage.style.opacity = dimOpacity.toFixed(3);
          dimensionalStage.style.visibility = dimOpacity > 0.005 ? "visible" : "hidden";
          dimensionalStage.style.clipPath = `inset(${clipTop.toFixed(1)}px 0px 0px 0px round ${cornerRadius.toFixed(1)}px ${cornerRadius.toFixed(1)}px 0px 0px)`;
          if (!prefersReducedMotion) {
            const bright = 1 + transitionIntensity * 0.18;
            dimensionalStage.style.filter = transitionIntensity > 0.01 ? `brightness(${bright.toFixed(3)})` : "none";
          }
        }

        syncUIWithScroll();
      } else if (transitionT < 0.96 && lastRenderedKey === "") {
        const expandT = smoothstep(0.0, 0.42, photoProgress);
        renderFrame(photoProgress, expandT);
      }

      if (!prefersReducedMotion) {
        smoothPointerX += (pointerX - smoothPointerX) * 0.08;
        smoothPointerY += (pointerY - smoothPointerY) * 0.08;
        const pointerChanged =
          Math.abs(smoothPointerX - lastPointerApplyX) > 0.0015 ||
          Math.abs(smoothPointerY - lastPointerApplyY) > 0.0015 ||
          scrollChanged;

        if (pointerChanged) {
          lastPointerApplyX = smoothPointerX;
          lastPointerApplyY = smoothPointerY;

          if (dimensionalFrame && transitionT > 0.02) {
            const dimRotY = smoothPointerX * 2.2;
            const dimRotX = -smoothPointerY * 1.8;
            const dimShiftX = -smoothPointerX * 12;
            const dimShiftY = -smoothPointerY * 9;
            dimensionalFrame.style.transform = `translate3d(${dimShiftX.toFixed(2)}px, ${dimShiftY.toFixed(2)}px, 0) rotateX(${dimRotX.toFixed(2)}deg) rotateY(${dimRotY.toFixed(2)}deg) scale(1.04)`;
          }

          if (stage3d && transitionT < 0.96) {
            const expandT = smoothstep(0.0, 0.42, photoProgress);
            const rotY = smoothPointerX * 2.2 * expandT;
            const rotX = -smoothPointerY * 1.6 * expandT;
            const shiftX = -smoothPointerX * 8;
            const shiftY = -smoothPointerY * 6;
            const photoZoom = 1.02 + transitionT * 0.05;
            stage3d.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${photoZoom.toFixed(3)})`;
          }
        }

        // Only draw particles in the Home section (Three.js Dimensional Field owns non-Home sections)
        if (transitionT < 0.95) {
          particlesCleared = false;
          const pw = particleCanvas.width;
          const ph = particleCanvas.height;
          particleCtx.clearRect(0, 0, pw, ph);
          for (const p of particles) {
            p.x += p.vx + smoothPointerX * 0.3 * p.z;
            p.y += p.vy - scrollVelocity * 0.018 * p.z + smoothPointerY * 0.2 * p.z;
            if (p.y < -12) p.y = ph + 12;
            if (p.y > ph + 12) p.y = -12;
            if (p.x < -12) p.x = pw + 12;
            if (p.x > pw + 12) p.x = -12;

            particleCtx.beginPath();
            particleCtx.arc(p.x, p.y, p.r * p.z, 0, Math.PI * 2);
            particleCtx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
            particleCtx.fill();
          }
        } else if (!particlesCleared && particleCanvas.width > 0) {
          particlesCleared = true;
          particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    const buildLoadOrder = () => {
      const order = [0];
      const seen = new Uint8Array(FRAME_COUNT);
      seen[0] = 1;
      for (let step = 16; step >= 1; step = Math.floor(step / 2)) {
        for (let i = 0; i < FRAME_COUNT; i += step) {
          if (!seen[i]) {
            seen[i] = 1;
            order.push(i);
          }
        }
        if (step === 1) break;
      }
      return order;
    };

    const loadSingleFrame = (index: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = framePath(index);
        const finish = () => {
          if (cancelled) {
            resolve();
            return;
          }
          frames[index] = img;
          loaded[index] = true;
          loadedCount += 1;
          const pct = Math.round((loadedCount / FRAME_COUNT) * 100);
          if (loaderTextRef.current) {
            loaderTextRef.current.textContent = `3D STAGE ${pct}%`;
          }
          if (loadedCount === FRAME_COUNT && loaderPillRef.current) {
            loaderPillRef.current.classList.add("is-done");
          }
          const span = Math.max(1, cachedDarkOffsetTop);
          const progress = clamp(currentY / span, 0, 1);
          if (lastRenderedKey === "" || Math.abs(progress * (FRAME_COUNT - 1) - index) <= 2) {
            lastRenderedKey = "";
          }
          resolve();
        };
        img.onload = () => {
          if (typeof img.decode === "function") img.decode().then(finish, finish);
          else finish();
        };
        img.onerror = () => resolve();
      });

    const preloadFrames = async () => {
      const queue = buildLoadOrder();
      const first = queue.shift();
      if (first !== undefined) await loadSingleFrame(first);
      let cursor = 0;
      const worker = async () => {
        while (cursor < queue.length && !cancelled) {
          await loadSingleFrame(queue[cursor++]);
        }
      };
      await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
    };

    let transitionTimer = 0;
    const scrollTo = (selector: string) => {
      if (selector !== "#hero" && selector !== "#top") {
        transitionTarget = 1;
        window.clearTimeout(transitionTimer);
        transitionTimer = window.setTimeout(() => {
          transitionTarget = 0;
        }, 620);
      } else {
        transitionTarget = 0;
      }
      if (selector === "#hero" || selector === "#top") {
        targetY = 0;
        return;
      }
      const id = selector.startsWith("#") ? selector.slice(1) : selector;
      const found = cachedSectionTops.find((s) => s.id === id);
      if (found) {
        targetY = clamp(found.top - 72, 0, maxScroll);
        return;
      }
      const el = document.querySelector(selector);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      targetY = clamp(rect.top + currentY - 72, 0, maxScroll);
    };

    scrollCtrlRef.current = { scrollTo, updateBounds };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 32;
      else if (e.deltaMode === 2) delta *= window.innerHeight;
      targetY = clamp(targetY + delta, 0, maxScroll);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchActive = true;
      touchLastY = e.touches[0].clientY;
      touchVelocity = 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!touchActive || e.touches.length !== 1) return;
      e.preventDefault();
      const y = e.touches[0].clientY;
      const delta = (touchLastY - y) * 1.35;
      touchLastY = y;
      touchVelocity = delta;
      targetY = clamp(targetY + delta, 0, maxScroll);
    };

    const onTouchEnd = () => {
      touchActive = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const step = 120;
      const page = window.innerHeight * 0.85;
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          targetY = clamp(targetY + step, 0, maxScroll);
          break;
        case "ArrowUp":
          e.preventDefault();
          targetY = clamp(targetY - step, 0, maxScroll);
          break;
        case "PageDown":
          e.preventDefault();
          targetY = clamp(targetY + page, 0, maxScroll);
          break;
        case "PageUp":
          e.preventDefault();
          targetY = clamp(targetY - page, 0, maxScroll);
          break;
        case " ":
          if (document.activeElement?.closest("[data-dock-item]")) return;
          e.preventDefault();
          targetY = clamp(targetY + (e.shiftKey ? -page : page), 0, maxScroll);
          break;
        case "Home":
          e.preventDefault();
          targetY = 0;
          break;
        case "End":
          e.preventDefault();
          targetY = maxScroll;
          break;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const tiltCleanup: (() => void)[] = [];
    if (!prefersReducedMotion) {
      scrollContent.querySelectorAll<HTMLElement>("[data-tilt]").forEach((card) => {
        const move = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          const rect = card.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / rect.width;
          const relY = (e.clientY - rect.top) / rect.height;
          card.style.setProperty("--mx", `${(relX * 100).toFixed(1)}%`);
          card.style.setProperty("--my", `${(relY * 100).toFixed(1)}%`);
          card.style.transform = `perspective(1000px) rotateX(${((0.5 - relY) * 8).toFixed(2)}deg) rotateY(${((relX - 0.5) * 8).toFixed(2)}deg) translateZ(6px)`;
        };
        const leave = () => {
          card.style.transform = "";
        };
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        tiltCleanup.push(() => {
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerleave", leave);
        });
      });
    }

    const resizeObs = new ResizeObserver(updateBounds);
    resizeObs.observe(scrollContent);

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", resizeCanvases, { passive: true });

    resizeCanvases();
    preloadFrames();
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      window.clearTimeout(transitionTimer);
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      tiltCleanup.forEach((fn) => fn());
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resizeCanvases);
    };
  }, []);

  useEffect(() => {
    requestAnimationFrame(() => {
      scrollContentRef.current
        ?.querySelectorAll<HTMLElement>(".skill-card:not(.is-hidden)")
        .forEach((el) => el.classList.add("is-visible"));
      scrollCtrlRef.current?.updateBounds();
    });
  }, [skillFilter]);

  const navigate = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    scrollCtrlRef.current?.scrollTo(target);
  };

  const handleCopy = async (key: string, value: string) => {
    if (!navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Allow default link behavior
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim() || !formMessage.trim()) return;
    const subject = encodeURIComponent(`[Portfolio] ${formSubject} — ${formName.trim()}`);
    const body = encodeURIComponent(
      `Name: ${formName.trim()}\nEmail: ${formEmail.trim()}\nSubject: ${formSubject}\n\n${formMessage.trim()}`,
    );
    setFormSent(true);
    window.location.href = `mailto:sattwik12.dev@gmail.com?subject=${subject}&body=${body}`;
    window.setTimeout(() => setFormSent(false), 4500);
  };

  const showSkill = (cat: Exclude<SkillCategory, "all">) =>
    skillFilter === "all" || skillFilter === cat;

  return (
    <>
      {/* Background Fill & 192-Frame 3D Animated Stage */}
      <div className="stage-bg-fill" ref={stageBgFillRef} aria-hidden="true" />
      <div className="stage-shell" ref={stageShellRef} aria-hidden="true">
        <div className="stage-3d" ref={stage3dRef}>
          <canvas id="sequence-canvas" ref={seqCanvasRef} />
          <canvas id="particle-canvas" ref={particleCanvasRef} />
        </div>
        <div className="stage-scrim" ref={stageScrimRef} />
      </div>

      {/* ThreeUI Dimensional Field Effect (Active for all non-Home sections with interactive transition) */}
      <div
        className="dimensional-stage"
        ref={dimensionalStageRef}
        aria-hidden="true"
      >
        <div className="dimensional-stage__inner" ref={dimensionalFrameRef}>
          <Scene />
        </div>
        <div className="dimensional-stage__aura" />
      </div>

      {/* Preload Micro-Pill */}
      <div className="loader-pill" ref={loaderPillRef} aria-live="polite">
        <span className="loader-dot" />
        <span ref={loaderTextRef}>3D STAGE 0%</span>
      </div>

      {/* Main Header Section Bar styled as ThreeUI Interactive Command Bar (atd-modern) */}
      <div className="portfolio-header-dock atd-modern">
        <header className="atd-modern__bar">
          <a
            className="atd-modern__brand"
            href="#hero"
            onClick={(e) => navigate(e, "#hero")}
          >
            <span className="atd-modern__mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect width="24" height="24" rx="4.5" fill="#E8E8E3" />
                <path d="M6 6h8.6L18 9.35v8.15H9.15L6 14.35V6Z" fill="#111" />
                <path d="M9 9h5.15L15 9.85V15H9.85L9 14.15V9Z" fill="#E8E8E3" />
                <path d="M12 9v6M9 12h6" stroke="#111" strokeWidth=".7" />
              </svg>
            </span>
            <span className="atd-modern__word">Sattwik</span>
          </a>

          <nav
            ref={dockNavRef}
            className="atd-modern__dock"
            aria-label="Primary"
            data-dock-state="idle"
            data-dock-max="0.00"
          >
            {HEADER_DOCK_ITEMS.map((item) => (
              <button
                key={item.id}
                className="atd-modern__item"
                data-dock-item
                type="button"
                aria-pressed={activeSection === item.id}
                onClick={() => scrollCtrlRef.current?.scrollTo(item.href)}
              >
                <span className="atd-modern__icon" aria-hidden="true">
                  <svg viewBox="0 0 16 16">{item.icon}</svg>
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="atd-modern__actions">
            <button
              className="atd-modern__ghost"
              type="button"
              onClick={() => scrollCtrlRef.current?.scrollTo("#education")}
            >
              Resume
            </button>
            <button
              className="atd-modern__cta"
              type="button"
              onClick={() => scrollCtrlRef.current?.scrollTo("#contact")}
            >
              <span>Hire me</span>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.2 8h9.1M8.6 4.3 12.4 8l-3.8 3.7" />
              </svg>
            </button>
          </div>
        </header>
      </div>

      {/* Built-In Virtual Scroll Viewport (Zero Browser Scrollbar) */}
      <div className="viewport">
        <main className="scroll-content" ref={scrollContentRef}>
          {/* HERO SECTION */}
          <section className="hero" id="hero" data-section="hero" ref={heroSectionRef}>
            <div className="hero-top" ref={heroTopRef}>
              <div className="hello-wrap">
                <span className="hello-pill">Hello!</span>
                <svg className="hello-sparks" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M6 20 L10 10" />
                  <path d="M13 24 L23 15" />
                  <path d="M16 28 L27 25" />
                </svg>
              </div>
              <h1 className="hero-title">
                I&apos;m <span className="accent-word">Sattwik</span>,<br />
                I build <span className="accent-word">solutions</span> for a better <span className="accent-word">tomorrow.</span>
              </h1>
            </div>

            <div className="hero-bottom-grid">
              <div className="hero-quote">
                <span className="quote-mark">&ldquo;</span>
                <p>
                  A passionate developer who loves turning ideas into real-world applications. I explore, learn, and build with a focus on impact, usability, and innovation.
                </p>
                <div className="hero-quote-sub">Next.js &bull; MERN &bull; Java &bull; SpringBoot </div>

                <div className="hero-gps" aria-label="Current location and IST time">
                  <div className="hero-gps-row">
                    <span className="gps-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                        <circle cx="12" cy="12" r="7.5" />
                      </svg>
                    </span>
                    <span className="gps-text">Currently in Kolkata, India</span>
                  </div>
                  <div className="hero-ist-time">
                    <span className="ist-live-dot" aria-hidden="true" />
                    <LiveIstClock />
                  </div>
                </div>

                <div className="hero-socials" aria-label="Developer profiles">
                  <a
                    href={PROFILE_LINKS.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    data-platform="github"
                    aria-label="GitHub Profile"
                  >
                    <span className="social-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                      </svg>
                    </span>
                  </a>

                  <a
                    href={PROFILE_LINKS.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    data-platform="linkedin"
                    aria-label="LinkedIn Profile"
                  >
                    <span className="social-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                      </svg>
                    </span>
                  </a>

                  <a
                    href={PROFILE_LINKS.leetcode}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    data-platform="leetcode"
                    aria-label="LeetCode Profile"
                  >
                    <span className="social-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0Zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382h-10.173Z" />
                      </svg>
                    </span>
                  </a>
                </div>

                <a
                  href="#contact"
                  className="open-opportunities"
                  onClick={(e) => navigate(e, "#contact")}
                >
                  <span className="open-dot" aria-hidden="true" />
                  <span>Open to opportunities</span>
                </a>
              </div>

              <div className="hero-center-spacer">
                <div className="hero-cta-pill">
                  <a href="#projects" className="cta-primary-pill" onClick={(e) => navigate(e, "#projects")}>
                    Portfolio
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="7" y1="17" x2="17" y2="7" />
                      <polyline points="7 7 17 7 17 17" />
                    </svg>
                  </a>
                  <a href="#contact" className="cta-secondary-pill" onClick={(e) => navigate(e, "#contact")}>Hire Me</a>
                </div>
              </div>

              <div className="hero-stat">
                <div className="stars" aria-label="5 out of 5">★★★★★</div>
                <div className="stat-big">3+</div>
                <div className="stat-sub">&bull; Freelancing Experiences</div>
              </div>
            </div>

            <div className="scroll-hint">
              <span className="scroll-dot-icon" />
              <span>Scroll</span>
            </div>
          </section>

          {/* DARK ROUNDED GLASSMORPHIC SHOWCASE (Dimensional Field Active Here) */}
          <div className="dark-showcase" ref={darkShowcaseRef}>

            {/* ABOUT & IMPACT METRICS */}
            <section className="section" id="about" data-section="about">
              <div className="container">
                <div className="section-split-head reveal">
                  <h2 className="section-title-dark">Profile &amp; <span>Impact</span></h2>
                  <p className="section-desc">
                    Building scalable full-stack architectures, Agentic AI workflows, and aligned generative AI models with precision - dedicated to adaptability, teamwork, and delivering impactful solutions.
                  </p>
                </div>

                <div className="metrics-row">
                  <article className="glass-card metric-box reveal" data-tilt>
                    <div className="metric-num">8,000+</div>
                    <div className="metric-desc">Python, C++ &amp; JavaScript code samples evaluated &amp; labeled</div>
                  </article>
                  <article className="glass-card metric-box reveal" data-tilt>
                    <div className="metric-num">95%+</div>
                    <div className="metric-desc">QA pass rate upheld for internal code-assist AI tools</div>
                  </article>
                  <article className="glass-card metric-box reveal" data-tilt>
                    <div className="metric-num">20,000</div>
                    <div className="metric-desc">Payment records optimized via bulk database updates</div>
                  </article>
                  <article className="glass-card metric-box reveal" data-tilt>
                    <div className="metric-num">3 Languages</div>
                    <div className="metric-desc">Bengali (Native), English &amp; Hindi (Professional Working)</div>
                  </article>
                </div>
              </div>
            </section>

            {/* SERVICES */}
            <section className="section" id="services" data-section="services">
              <div className="container">
                <div className="section-split-head reveal">
                  <h2 className="section-title-dark">My <span>Services</span></h2>
                  <p className="section-desc">
                    End-to-end engineering combining modern React/Next.js interfaces, low-latency distributed backends, and high-precision AI model training &amp; evaluation.
                  </p>
                </div>

                <div className="services-grid">
                  <article className="glass-card service-card reveal" data-tilt>
                    <div>
                      <div className="service-head">
                        <h3 className="service-name">Full-Stack Web Apps</h3>
                      </div>
                      <p className="service-body">
                        Responsive, production-grade applications using Next.js, ReactJS, TypeScript, Tailwind CSS, and Shadcn paired with PostgreSQL, Prisma, and MongoDB.
                      </p>
                      <div className="service-tags">
                        <span className="pill-tag">Next.js</span>
                        <span className="pill-tag">TypeScript</span>
                        <span className="pill-tag">Tailwind CSS</span>
                      </div>
                    </div>
                    <div className="service-footer">
                      <span className="service-meta">01 / FRONTEND &amp; UI</span>
                      <a href="#projects" className="circle-arrow" aria-label="View Full-Stack Projects" onClick={(e) => navigate(e, "#projects")}>&#8599;</a>
                    </div>
                  </article>

                  <article className="glass-card service-card reveal" data-tilt>
                    <div>
                      <div className="service-head">
                        <h3 className="service-name">Backend &amp; Agentic AI</h3>
                      </div>
                      <p className="service-body">
                        High-throughput RESTful APIs, Redis caching, BullMQ background workers, MCP servers, and Gemini-powered Agentic AI integrations built for reliability.
                      </p>
                      <div className="service-tags">
                        <span className="pill-tag">Node.js</span>
                        <span className="pill-tag">MCP Server</span>
                        <span className="pill-tag">Redis / BullMQ</span>
                      </div>
                    </div>
                    <div className="service-footer">
                      <span className="service-meta">02 / SYSTEMS &amp; AI</span>
                      <a href="#projects" className="circle-arrow" aria-label="View Backend Projects" onClick={(e) => navigate(e, "#projects")}>&#8599;</a>
                    </div>
                  </article>

                  <article className="glass-card service-card reveal" data-tilt>
                    <div>
                      <div className="service-head">
                        <h3 className="service-name">RLHF, SFT &amp; Code QA</h3>
                      </div>
                      <p className="service-body">
                        Supervised Fine-Tuning, Reward Model preference ranking, Voice Activity Detection (VAD), and rigorous Python/C++/JS code evaluation with 95%+ QA precision.
                      </p>
                      <div className="service-tags">
                        <span className="pill-tag">RLHF &amp; SFT</span>
                        <span className="pill-tag">VAD Labeling</span>
                        <span className="pill-tag">Code QA</span>
                      </div>
                    </div>
                    <div className="service-footer">
                      <span className="service-meta">03 / AI ALIGNMENT</span>
                      <a href="#experience" className="circle-arrow" aria-label="View AI Alignment Experience" onClick={(e) => navigate(e, "#experience")}>&#8599;</a>
                    </div>
                  </article>
                </div>
              </div>
            </section>


            {/* EXPERIENCE */}
            <section className="section" id="experience" data-section="experience">
              <div className="container">
                <div className="section-split-head reveal">
                  <h2 className="section-title-dark">Work <span>Experience</span></h2>
                  <p className="section-desc">
                    Combining production Full-Stack Web Engineering with hands-on GenAI model alignment, RLHF, VAD speech annotation, and code QA.
                  </p>
                </div>

                <div className="exp-grid">
                  <article className="glass-card exp-card reveal" data-tilt>
                    <div className="exp-header">
                      <h3 className="exp-role">AI Data Training &amp; Annotation <span className="exp-org">&mdash; Alignerr</span></h3>
                      <span className="exp-date">2024 &ndash; PRESENT</span>
                    </div>
                    <ul className="bullet-list">
                      <li>Drove refinement of <strong>Generative AI (GenAI)</strong> systems across multiple data training and evaluation workflows.</li>
                      <li>Enhanced Conversational AI via detailed <strong>Voice Activity Detection (VAD) Labeling</strong> and speech transcription.</li>
                      <li>Ranked responses in <strong>Prompt Queue Ranking Projects</strong> as a human-in-the-loop optimizing user intent alignment.</li>
                      <li>Contributed to Multimodal GenAI expansion as <strong>AI Voice Trainer &ndash; English (Contract)</strong>.</li>
                    </ul>
                  </article>

                  <article className="glass-card exp-card reveal" data-tilt>
                    <div className="exp-header">
                      <h3 className="exp-role">AI Data Trainer <span className="exp-org">&mdash; Invisible</span></h3>
                      <span className="exp-date">2024 &ndash; 2026</span>
                    </div>
                    <ul className="bullet-list">
                      <li>Evaluated and labeled over <strong>8,000 code samples</strong> across Python, C++, and JavaScript on Labelbox &amp; proprietary tools.</li>
                      <li>Designed a <strong>standardized evaluation rubric</strong> covering correctness, efficiency, style, and documentation.</li>
                      <li>Executed unit tests, reproduced errors, and debugged AI-generated code in native <strong>Python and C++</strong> environments.</li>
                      <li>Upheld a rigorous <strong>95%+ QA pass rate</strong> as primary QA specialist for internal code-assist tools.</li>
                    </ul>
                  </article>

                  <article className="glass-card exp-card reveal" data-tilt>
                    <div className="exp-header">
                      <h3 className="exp-role">Full-Stack Developer <span className="exp-org">&mdash; Internshala</span></h3>
                      <span className="exp-date">2024 &ndash; 2025</span>
                    </div>
                    <ul className="bullet-list">
                      <li>Built responsive web applications using <strong>React.js</strong> and <strong>TailwindCSS</strong>, improving user engagement.</li>
                      <li>Implemented <strong>RESTful APIs</strong> with Node.js, Express, and <strong>JWT-based authentication</strong>.</li>
                      <li>Optimized <strong>MongoDB</strong> queries to reduce query response latency across backend endpoints.</li>
                      <li>Collaborated through code reviews and <strong>Agile methodologies</strong>.</li>
                    </ul>
                  </article>

                  <article className="glass-card exp-card reveal" data-tilt>
                    <div className="exp-header">
                      <h3 className="exp-role">Advanced AI Data Trainer</h3>
                      <span className="exp-date">2024</span>
                    </div>
                    <ul className="bullet-list">
                      <li>Enforced rigorous quality assurance protocols for factual accuracy and source validation.</li>
                      <li>Applied hands-on refinement techniques including <strong>Supervised Fine-Tuning (SFT)</strong> and <strong>RLHF</strong>.</li>
                      <li>Executed preference ranking tasks to generate high-quality feedback data for <strong>Reward Model</strong> training.</li>
                      <li>Validated complex sources to strengthen the depth and safety of AI knowledge representation.</li>
                    </ul>
                  </article>
                </div>
              </div>
            </section>

            {/* FEATURED PROJECTS */}
            <section className="section" id="projects" data-section="projects">
              <div className="container">
                <div className="section-split-head reveal">
                  <h2 className="section-title-dark">Featured <span>Projects</span></h2>
                  <p className="section-desc">
                    Scalable engineering systems featuring distributed job queues, real-time AI dashboards, and global weather forecasting.
                  </p>
                </div>

                <div className="projects-grid">
                  <article className="glass-card project-card reveal" data-tilt>
                    <div>
                      <div className="project-head">
                        <div className="project-kicker">PROJECT 01</div>
                        <a
                          href="https://github.com/Sattwik13/Token-price-interpolator"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-link"
                        >
                          GitHub &#8599;
                        </a>
                      </div>
                      <h3 className="project-title">Token Price Interpolation Engine</h3>
                      <ul className="bullet-list">
                        <li>Full-stack Next.js app for historical ERC-20 token pricing with <strong>Redis caching (5-min TTL)</strong> and MongoDB persistence.</li>
                        <li>Engineered <strong>BullMQ</strong> background workers/schedules, Alchemy batching with exponential backoff, and rate-limited <code>GET /api/price</code> &amp; <code>POST /api/schedule</code> routes.</li>
                        <li>Implemented timestamp-weighted linear interpolation with cache/write-through persistence.</li>
                      </ul>
                    </div>
                    <div className="stack-row">
                      <span className="stack-chip">TypeScript</span>
                      <span className="stack-chip">Next.js</span>
                      <span className="stack-chip">Redis</span>
                      <span className="stack-chip">BullMQ</span>
                      <span className="stack-chip">Express.js</span>
                      <span className="stack-chip">MongoDB Atlas</span>
                      <span className="stack-chip">Zustand</span>
                    </div>
                  </article>

                  <article className="glass-card project-card reveal" data-tilt>
                    <div>
                      <div className="project-head">
                        <div className="project-kicker">PROJECT 02</div>
                        <a
                          href="https://finintel-sattwik-mannas-projects.vercel.app/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-link"
                        >
                          Live Demo &#8599;
                        </a>
                      </div>
                      <h3 className="project-title">FinIntel &ndash; AI Personal Finance Dashboard</h3>
                      <ul className="bullet-list">
                        <li><strong>Clerk</strong> authentication &amp; real-time interactive dashboard with multi-account views and <strong>Recharts</strong> visual summaries.</li>
                        <li><strong>Prisma + PostgreSQL</strong> versioned schemas, <strong>Inngest</strong> recurring/monthly automation, and <strong>Resend + React Email</strong> reports.</li>
                        <li><strong>Supabase</strong> storage and <strong>Gemini 1.5 Flash</strong> for AI report generation and receipt scanning.</li>
                      </ul>
                    </div>
                    <div className="stack-row">
                      <span className="stack-chip">Next.js</span>
                      <span className="stack-chip">PostgreSQL</span>
                      <span className="stack-chip">Prisma</span>
                      <span className="stack-chip">Gemini 1.5 Flash</span>
                      <span className="stack-chip">Inngest</span>
                      <span className="stack-chip">Resend</span>
                      <span className="stack-chip">Arcjet</span>
                    </div>
                  </article>

                  <article className="glass-card project-card reveal" data-tilt>
                    <div>
                      <div className="project-head">
                        <div className="project-kicker">PROJECT 03</div>
                        <a
                          href="https://weather-forecast-app-sg4m.vercel.app/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-link"
                        >
                          Live Demo &#8599;
                        </a>
                      </div>
                      <h3 className="project-title">Weather App</h3>
                      <ul className="bullet-list">
                        <li>Developed a responsive weather forecasting web application using <strong>HTML, Tailwind CSS, and JavaScript</strong>, enabling users to search real-time weather conditions for any city worldwide.</li>
                        <li>Integrated the <strong>OpenWeatherMap REST API</strong> to fetch and display current weather data and a <strong>5-day forecast</strong>, including temperature, humidity, and conditions.</li>
                        <li>Designed a mobile-friendly, utility-first UI with <strong>Tailwind CSS</strong>, improving load performance and cross-device usability.</li>
                      </ul>
                    </div>
                    <div className="stack-row">
                      <span className="stack-chip">JavaScript</span>
                      <span className="stack-chip">TailwindCSS</span>
                      <span className="stack-chip">HTML</span>
                      <span className="stack-chip">Express.js</span>
                      <span className="stack-chip">REST API</span>
                    </div>
                  </article>
                </div>
              </div>
            </section>

            {/* SKILLS */}
            <section className="section" id="skills" data-section="skills">
              <div className="container">
                <div className="section-split-head reveal">
                  <h2 className="section-title-dark">Technical <span>Skills</span></h2>
                  <p className="section-desc">Filter across languages, backend &amp; Agentic AI, AI models, DevOps, operating systems, databases, and productivity tools.</p>
                </div>

                <div className="filter-bar reveal" role="tablist" aria-label="Skill Categories">
                  {SKILL_FILTERS.map((cat) => (
                    <button
                      key={cat.id}
                      className={`filter-btn${skillFilter === cat.id ? " active" : ""}`}
                      type="button"
                      onClick={() => setSkillFilter(cat.id)}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="skills-grid">
                  <article className={`glass-card skill-card reveal${!showSkill("languages") ? " is-hidden" : ""}`} data-tilt>
                    <h3 className="skill-title">Languages</h3>
                    <div className="chip-wrap">
                      {["C++", "Java", "TypeScript", "Python", "JavaScript", "SQL", "HTML", "CSS"].map((s) => (
                        <span key={s} className="pill-tag">{s}</span>
                      ))}
                    </div>
                  </article>

                  <article className={`glass-card skill-card reveal${!showSkill("backend") ? " is-hidden" : ""}`} data-tilt>
                    <h3 className="skill-title">Backend &amp; Agentic AI</h3>
                    <div className="chip-wrap">
                      {["Node.js", "Express.js", "SpringBoot", "RESTful APIs", "JSON", "MCP server", "Agentic AI"].map((s) => (
                        <span key={s} className="pill-tag">{s}</span>
                      ))}
                    </div>
                  </article>

                  <article className={`glass-card skill-card reveal${!showSkill("frontend") ? " is-hidden" : ""}`} data-tilt>
                    <h3 className="skill-title">Frontend &amp; Styling</h3>
                    <div className="chip-wrap">
                      {["Next.js", "ReactJS", "Tailwind CSS", "Shadcn"].map((s) => (
                        <span key={s} className="pill-tag">{s}</span>
                      ))}
                    </div>
                  </article>

                  <article className={`glass-card skill-card reveal${!showSkill("databases") ? " is-hidden" : ""}`} data-tilt>
                    <h3 className="skill-title">Databases &amp; Storage</h3>
                    <div className="chip-wrap">
                      {["MongoDB", "MySQL", "PostgreSQL", "Prisma", "Redis", "Supabase"].map((s) => (
                        <span key={s} className="pill-tag">{s}</span>
                      ))}
                    </div>
                  </article>

                  <article className={`glass-card skill-card reveal${!showSkill("databases") ? " is-hidden" : ""}`} data-tilt>
                    <h3 className="skill-title">Developer Tools</h3>
                    <div className="chip-wrap">
                      {["Git", "GitHub", "Postman", "BullMQ"].map((s) => (
                        <span key={s} className="pill-tag">{s}</span>
                      ))}
                    </div>
                  </article>

                  <article className={`glass-card skill-card reveal${!showSkill("devops") ? " is-hidden" : ""}`} data-tilt>
                    <h3 className="skill-title">DevOps</h3>
                    <div className="chip-wrap">
                      {["Docker", "Kafka", "CI/CD"].map((s) => (
                        <span key={s} className="pill-tag">{s}</span>
                      ))}
                    </div>
                  </article>

                  <article className={`glass-card skill-card reveal${!showSkill("ai-model") ? " is-hidden" : ""}`} data-tilt>
                    <h3 className="skill-title">AI Model</h3>
                    <div className="chip-wrap">
                      {["Gemini-3.1-flash", "Gemini 4 Hydrogen", "Gemini Nano Banana", "ChatGPT", "Claude Sonnet", "DeepSeek"].map((s) => (
                        <span key={s} className="pill-tag">{s}</span>
                      ))}
                    </div>
                  </article>

                  <article className={`glass-card skill-card reveal${!showSkill("craft") ? " is-hidden" : ""}`} data-tilt>
                    <h3 className="skill-title">AI Evaluation &amp; Data Craft</h3>
                    <div className="chip-wrap">
                      {["Code Evaluation", "Debugging", "Annotation & Labelling", "Search Engine Evaluation", "Audio/Video Transcription", "Proofreading & Editing", "Data Collection"].map((s) => (
                        <span key={s} className="pill-tag">{s}</span>
                      ))}
                    </div>
                  </article>

                  <article className={`glass-card skill-card reveal${!showSkill("os") ? " is-hidden" : ""}`} data-tilt>
                    <h3 className="skill-title">Operating System</h3>
                    <div className="chip-wrap">
                      {["Windows", "Linux", "MacOS"].map((s) => (
                        <span key={s} className="pill-tag">{s}</span>
                      ))}
                    </div>
                  </article>

                  <article className={`glass-card skill-card reveal${!showSkill("office") ? " is-hidden" : ""}`} data-tilt>
                    <h3 className="skill-title">MS Office</h3>
                    <div className="chip-wrap">
                      {["Microsoft Word", "Microsoft Excel", "Microsoft PowerPoint", "OneNote"].map((s) => (
                        <span key={s} className="pill-tag">{s}</span>
                      ))}
                    </div>
                  </article>
                </div>
              </div>
            </section>

            {/* EDUCATION & CREDENTIALS */}
            <section className="section" id="education" data-section="education">
              <div className="container">
                <div className="section-split-head reveal">
                  <h2 className="section-title-dark">Education &amp; <span>Credentials</span></h2>
                </div>

                <div className="edu-grid">
                  <article className="glass-card edu-card reveal" data-tilt>
                    <h3 className="skill-title">Academic Background</h3>

                    <div className="edu-item">
                      <div className="edu-school">Mallabhum Institute Of Technology</div>
                      <div className="edu-degree">Bachelor of Technology in Computer Science Engineering</div>
                      <div className="edu-meta">
                        <span className="gpa-badge">GPA: 8.0</span>
                        <span>July 2021 &ndash; July 2024</span>
                        <span>Bishnupur, West Bengal</span>
                      </div>
                    </div>

                    <div className="edu-item">
                      <div className="edu-school">Iswar Chandra Vidyasagar Polytechnic (Govt.)</div>
                      <div className="edu-degree">Diploma in Computer Science And Technology</div>
                      <div className="edu-meta">
                        <span className="gpa-badge">GPA: 8.2</span>
                        <span>June 2018 &ndash; June 2021</span>
                        <span>Jhargram, West Bengal</span>
                      </div>
                    </div>
                  </article>

                  <article className="glass-card edu-card reveal" data-tilt>
                    <h3 className="skill-title">Languages &amp; Achievements</h3>

                    <div className="lang-row">
                      <span>Bengali</span>
                      <span className="lang-prof">Native</span>
                    </div>
                    <div className="lang-row">
                      <span>English</span>
                      <span className="lang-prof">Professional Working Proficiency</span>
                    </div>
                    <div className="lang-row">
                      <span>Hindi</span>
                      <span className="lang-prof">Professional Working Proficiency</span>
                    </div>

                    <ul className="bullet-list" style={{ marginTop: 20 }}>
                      <li><strong>LeetCode Profile</strong> &mdash; 1371 Contest Rating</li>
                      <li>
                        <strong>Full Stack Development Training Program</strong>{" "}
                        <a
                          href="https://trainings.internshala.com/view_certificate/8nqiyiz2iks/77i2thd7amm/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cert-link"
                        >
                          Certificate &#8599;
                        </a>
                      </li>
                      <li>
                        <strong>Career Essentials in Software Development</strong>{" "}
                        <a
                          href="https://drive.google.com/file/d/1Ek9ErnoHlrFfhK00FYX4DOmAuYPbqK2-/view"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cert-link"
                        >
                          Certificate &#8599;
                        </a>
                      </li>
                    </ul>
                  </article>
                </div>
              </div>
            </section>

            {/* CONTACT */}
            <section className="section contact-section" id="contact" data-section="contact">
              <div className="container">
                <div className="contact-split">
                  <div className="contact-intro reveal">
                    <h2 className="contact-hero-title">
                      Let&apos;s Build<br />
                      Something<br />
                      Amazing <span className="contact-accent">Together.</span>
                    </h2>
                    <p className="contact-lead">
                      Have a project idea, collaboration opportunity, or just want to connect? I&apos;d love to hear from you. Whether it&apos;s about AI, web development, or something exciting &mdash; let&apos;s turn ideas into reality.
                    </p>

                    <div className="contact-tiles">
                      <a
                        href="mailto:sattwik.dev03@gmail.com"
                        className="glass-card contact-tile"
                        data-tilt
                        onClick={() => handleCopy("email", "sattwik.dev03@gmail.com")}
                      >
                        <span className="tile-icon tile-icon--accent" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2" y="4" width="20" height="16" rx="3" />
                            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                          </svg>
                        </span>
                        <span className="tile-body">
                          <span className="tile-label">{copiedKey === "email" ? "Email Copied" : "Email"}</span>
                          <span className="tile-val">sattwik.dev03@gmail.com</span>
                          <span className="tile-val">sattwikmanna6359@gmail.com</span>
                        </span>
                        <span className="tile-arrow" aria-hidden="true">&#8599;</span>
                      </a>

                      <a
                        href={PROFILE_LINKS.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-card contact-tile"
                        data-tilt
                      >
                        <span className="tile-icon tile-icon--dark" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                          </svg>
                        </span>
                        <span className="tile-body">
                          <span className="tile-label">GitHub</span>
                          <span className="tile-val">Explore code &amp; repos</span>
                        </span>
                        <span className="tile-arrow" aria-hidden="true">&#8599;</span>
                      </a>

                      <a
                        href={PROFILE_LINKS.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-card contact-tile"
                        data-tilt
                      >
                        <span className="tile-icon tile-icon--linkedin" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                          </svg>
                        </span>
                        <span className="tile-body">
                          <span className="tile-label">LinkedIn</span>
                          <span className="tile-val">Connect professionally</span>
                        </span>
                        <span className="tile-arrow" aria-hidden="true">&#8599;</span>
                      </a>

                      <a
                        href="tel:+917001096359"
                        className="glass-card contact-tile"
                        data-tilt
                        onClick={() => handleCopy("phone", "+917001096359")}
                      >
                        <span className="tile-icon tile-icon--accent" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                            <circle cx="12" cy="10" r="3" />
                          </svg>
                        </span>
                        <span className="tile-body">
                          <span className="tile-label">Location</span>
                          <span className="tile-val">Kolkata, India</span>
                        </span>
                        <span className="tile-arrow" aria-hidden="true">&#8599;</span>
                      </a>
                    </div>
                  </div>

                  <div className="glass-card contact-form-card reveal" data-tilt>
                    <div className="form-eyebrow">
                      <span className="form-eyebrow-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
                          <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" />
                          <circle cx="12" cy="12" r="2" />
                          <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" />
                          <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" />
                        </svg>
                      </span>
                      <span>SEND A MESSAGE</span>
                    </div>

                    <h3 className="form-title">
                      I&apos;m all <span className="contact-accent">ears!</span>
                    </h3>
                    <p className="form-subtitle">
                      Fill out the form below and I&apos;ll get back to you as soon as possible.
                    </p>

                    <form className="contact-form" onSubmit={handleContactSubmit}>
                      <div className="form-row-2">
                        <label className="form-field">
                          <span>Your Name</span>
                          <input
                            type="text"
                            placeholder="Raj"
                            value={formName}
                            onChange={(e) => setFormName(e.target.value)}
                            required
                          />
                        </label>
                        <label className="form-field">
                          <span>Your Email</span>
                          <input
                            type="email"
                            placeholder="raj@example.com"
                            value={formEmail}
                            onChange={(e) => setFormEmail(e.target.value)}
                            required
                          />
                        </label>
                      </div>

                      <label className="form-field">
                        <span>Subject</span>
                        <select
                          value={formSubject}
                          onChange={(e) => setFormSubject(e.target.value)}
                        >
                          <option value="Project Collaboration">Project Collaboration</option>
                          <option value="Full Stack AI Role">Full Stack AI Role</option>
                          <option value="Freelance / Contract">Freelance / Contract</option>
                          <option value="General Inquiry">General Inquiry</option>
                        </select>
                      </label>

                      <label className="form-field">
                        <span>Message</span>
                        <textarea
                          rows={4}
                          placeholder="Tell me about your idea, project, or just say hi!"
                          value={formMessage}
                          onChange={(e) => setFormMessage(e.target.value)}
                          required
                        />
                      </label>

                      <button type="submit" className="form-submit-btn">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="m22 2-7 20-4-9-9-4Z" />
                          <path d="M22 2 11 13" />
                        </svg>
                        <span>{formSent ? "Opening Mail Client..." : "Send Message"}</span>
                        <span aria-hidden="true">&rarr;</span>
                      </button>
                    </form>
                  </div>
                </div>

                <footer className="footer-bar">
                  <span>&copy; 2026 Sattwik Manna &bull; All rights reserved </span>
                  <button type="button" className="back-top-btn" onClick={(e) => navigate(e, "#hero")}>Back to Top &uarr;</button>
                </footer>
              </div>
            </section>
          </div>
        </main>
      </div>
    </>
  );
}
