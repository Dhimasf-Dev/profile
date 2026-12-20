"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function drawDino(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  isDead: boolean,
  isJumping: boolean,
  legFrame: number,
  scale = 2
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = isDead ? "#f43f5e" : "#00f5a0";
  const topY = -26;

  // Head & Snout
  ctx.fillRect(11, topY, 13, 10);
  ctx.fillRect(10, topY + 2, 2, 8);

  // Eye
  ctx.fillStyle = "#07090e";
  if (isDead) {
    ctx.fillRect(14, topY + 2, 2, 2);
    ctx.fillRect(16, topY + 4, 2, 2);
  } else {
    ctx.fillRect(14, topY + 2, 2, 2);
  }

  // Mouth
  ctx.fillRect(18, topY + 7, 6, 2);

  // Body & Torso
  ctx.fillStyle = isDead ? "#f43f5e" : "#00f5a0";
  ctx.fillRect(7, topY + 10, 10, 10);
  ctx.fillRect(17, topY + 12, 3, 4);

  // Tail
  ctx.fillRect(4, topY + 11, 4, 6);
  ctx.fillRect(1, topY + 12, 4, 4);
  ctx.fillRect(0, topY + 13, 2, 2);

  // Legs
  if (isDead || isJumping) {
    ctx.fillRect(9, topY + 20, 3, 4);
    ctx.fillRect(14, topY + 20, 3, 4);
  } else if (legFrame === 0) {
    ctx.fillRect(8, topY + 20, 3, 6);
    ctx.fillRect(8, topY + 24, 5, 2);
    ctx.fillRect(14, topY + 20, 3, 3);
  } else {
    ctx.fillRect(14, topY + 20, 3, 6);
    ctx.fillRect(14, topY + 24, 5, 2);
    ctx.fillRect(8, topY + 20, 3, 3);
  }

  ctx.restore();
}

function StarfieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isMobile = () => (window.innerWidth || 1000) <= 640;
    const starCount = isMobile() ? 95 : 180;

    interface Star {
      x: number;
      y: number;
      size: number;
      alpha: number;
      alphaDelta: number;
      speed: number;
      color: string;
    }

    const colors = ["#ffffff", "#e2e8f0", "#a5f3fc", "#6ee7b7", "#cbd5e1"];
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.6 + 1.0,
      alpha: Math.random() * 0.6 + 0.4,
      alphaDelta: (Math.random() * 0.015 + 0.005) * (Math.random() > 0.5 ? 1 : -1),
      speed: Math.random() * 0.25 + 0.06,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let shootingStar: { x: number; y: number; len: number; speed: number; angle: number; alpha: number } | null = null;
    let nextShootingStarIn = Math.floor(180 + Math.random() * 240);

    const onResize = () => {
      if (!canvas) return;
      const nextDpr = Math.min(2, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * nextDpr);
      canvas.height = Math.floor(height * nextDpr);
      ctx.setTransform(nextDpr, 0, 0, nextDpr, 0, 0);
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    const loop = () => {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      // Render stars
      for (const s of stars) {
        s.y -= s.speed;
        if (s.y < 0) {
          s.y = height;
          s.x = Math.random() * width;
        }

        s.alpha += s.alphaDelta;
        if (s.alpha > 0.9 || s.alpha < 0.15) {
          s.alphaDelta = -s.alphaDelta;
        }

        ctx.fillStyle = s.color;
        ctx.globalAlpha = Math.max(0.1, Math.min(1, s.alpha));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shooting star logic
      nextShootingStarIn--;
      if (nextShootingStarIn <= 0 && !shootingStar) {
        shootingStar = {
          x: Math.random() * (width * 0.7) + width * 0.1,
          y: Math.random() * (height * 0.4),
          len: Math.random() * 80 + 70,
          speed: Math.random() * 8 + 12,
          angle: Math.PI / 4 + (Math.random() * 0.2 - 0.1),
          alpha: 1,
        };
        nextShootingStarIn = Math.floor(300 + Math.random() * 400);
      }

      if (shootingStar) {
        const dx = Math.cos(shootingStar.angle) * shootingStar.len;
        const dy = Math.sin(shootingStar.angle) * shootingStar.len;
        const grad = ctx.createLinearGradient(
          shootingStar.x,
          shootingStar.y,
          shootingStar.x - dx,
          shootingStar.y - dy
        );
        grad.addColorStop(0, `rgba(255, 255, 255, ${shootingStar.alpha})`);
        grad.addColorStop(0.3, `rgba(0, 245, 160, ${shootingStar.alpha * 0.7})`);
        grad.addColorStop(1, "transparent");

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(shootingStar.x - dx, shootingStar.y - dy);
        ctx.stroke();

        shootingStar.x += Math.cos(shootingStar.angle) * shootingStar.speed;
        shootingStar.y += Math.sin(shootingStar.angle) * shootingStar.speed;
        shootingStar.alpha -= 0.02;

        if (shootingStar.alpha <= 0 || shootingStar.x > width + 100 || shootingStar.y > height + 100) {
          shootingStar = null;
        }
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className="starfield-container" aria-hidden="true">
      <canvas ref={canvasRef} className="starfield-canvas" />
    </div>
  );
}

function DinoRunner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const lastTapRef = useRef(0);

  const stateRef = useRef({
    gameState: "idle" as "idle" | "running" | "gameover",
    score: 0,
    highScore: 0,
    frames: 0,
    dinoY: 165,
    dinoVy: 0,
    isJumping: false,
    speed: 6,
    obstacles: [] as { x: number; w: number; h: number; type: number }[],
    groundOffset: 0,
    nextObstacleIn: 70,
  });

  const jump = useCallback(() => {
    const s = stateRef.current;
    const isMobile = typeof window !== "undefined" && window.innerWidth <= 640;
    const groundY = isMobile ? 128 : 165;
    const jumpVel = isMobile ? -11.5 : -13.5;

    if (s.gameState === "idle" || s.gameState === "gameover") {
      s.gameState = "running";
      s.score = 0;
      s.frames = 0;
      s.dinoY = groundY;
      s.dinoVy = jumpVel;
      s.isJumping = true;
      s.speed = isMobile ? 4 : 4.5;
      s.obstacles = [];
      s.nextObstacleIn = 70;
      setScore(0);
      return;
    }

    if (s.gameState === "running" && !s.isJumping && s.dinoY >= groundY) {
      s.dinoVy = jumpVel;
      s.isJumping = true;
    }
  }, []);

  const handleTap = useCallback(
    (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      if (el?.closest?.("a, button, input, textarea, .cv-modal-backdrop")) return;
      const now = Date.now();
      if (now - lastTapRef.current < 120) return;
      if (window.scrollY < 350) {
        lastTapRef.current = now;
        jump();
      }
    },
    [jump]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        if (window.scrollY < 350) {
          e.preventDefault();
          jump();
        }
      }
    };
    const onTouchStart = (e: TouchEvent) => handleTap(e.target);
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      handleTap(e.target);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [jump, handleTap]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isMobileView = () => (window.innerWidth || 1000) <= 640;
    const setupCanvas = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = window.innerWidth || 1000;
      const h = isMobileView() ? 160 : 210;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };
    let { w: width, h: height } = setupCanvas();

    const onResize = () => {
      if (!canvas) return;
      const next = setupCanvas();
      width = next.w;
      height = next.h;
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(2.5, Math.max(0.25, (now - lastTime) / (1000 / 60)));
      lastTime = now;

      const s = stateRef.current;
      ctx.clearRect(0, 0, width, height);

      const isMobile = width <= 640;
      const groundY = isMobile ? 128 : 165;
      const scale = isMobile ? 1.5 : 2;
      const dinoX = Math.max(isMobile ? 32 : 54, Math.min(160, Math.floor(width * 0.12)));

      if (s.gameState === "idle") {
        s.dinoY = groundY;
      }

      // Logic (delta-normalized to 60fps so 120Hz/144Hz displays don't run 2x faster)
      if (s.gameState === "running") {
        s.frames += dt;
        const nextScore = Math.floor(s.frames / 4);
        if (nextScore !== s.score) {
          s.score = nextScore;
          setScore(nextScore);
          if (nextScore > s.highScore) {
            s.highScore = nextScore;
            setHighScore(nextScore);
          }
        }
        s.speed = Math.min(9.5, (isMobile ? 4 : 4.5) + s.score * 0.002);

        // Ground scroll
        s.groundOffset = (s.groundOffset + s.speed * dt) % 45;

        // Jump physics
        if (s.isJumping) {
          s.dinoVy += (isMobile ? 0.6 : 0.65) * dt;
          s.dinoY += s.dinoVy * dt;
          if (s.dinoY >= groundY) {
            s.dinoY = groundY;
            s.dinoVy = 0;
            s.isJumping = false;
          }
        }

        // Spawn obstacles
        s.nextObstacleIn -= dt;
        if (s.nextObstacleIn <= 0) {
          const type = Math.random() > 0.4 ? 1 : 2;
          s.obstacles.push({
            x: width + 25,
            w: isMobile ? (type === 1 ? 16 : 30) : (type === 1 ? 22 : 42),
            h: isMobile ? (type === 1 ? 32 : 38) : (type === 1 ? 44 : 50),
            type,
          });
          s.nextObstacleIn = Math.floor((isMobile ? 65 : 75) + Math.random() * (isMobile ? 45 : 55));
        }

        // Move obstacles & collision
        const dinoW = 24 * scale;
        const dinoH = 26 * scale;
        const dinoBox = { x: dinoX + 6, y: s.dinoY - dinoH + 4, w: dinoW - 12, h: dinoH - 6 };

        for (let i = s.obstacles.length - 1; i >= 0; i--) {
          const obs = s.obstacles[i];
          obs.x -= s.speed * dt;

          const obsBox = { x: obs.x + 3, y: groundY - obs.h + 2, w: obs.w - 6, h: obs.h - 3 };
          if (
            dinoBox.x < obsBox.x + obsBox.w &&
            dinoBox.x + dinoBox.w > obsBox.x &&
            dinoBox.y < obsBox.y + obsBox.h &&
            dinoBox.y + dinoBox.h > obsBox.y
          ) {
            s.gameState = "gameover";
          }

          if (obs.x + obs.w < -30) {
            s.obstacles.splice(i, 1);
          }
        }
      }

      // Ground Line
      ctx.strokeStyle = "rgba(0, 245, 160, 0.45)";
      ctx.lineWidth = isMobile ? 1.5 : 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(width, groundY);
      ctx.stroke();

      // Terrain markings
      ctx.fillStyle = "rgba(0, 245, 160, 0.25)";
      for (let gx = -s.groundOffset; gx < width; gx += (isMobile ? 35 : 45)) {
        ctx.fillRect(gx, groundY + 4, isMobile ? 8 : 12, 1.5);
        ctx.fillRect(gx + (isMobile ? 16 : 24), groundY + (isMobile ? 8 : 11), isMobile ? 4 : 6, 1.5);
      }

      // Obstacles (Cacti)
      for (const obs of s.obstacles) {
        const obsY = groundY - obs.h;
        ctx.fillStyle = "#00d2ff";
        const stemW = isMobile ? 7 : 9;
        const stemX = obs.x + Math.floor((obs.w - stemW) / 2);
        ctx.fillRect(stemX, obsY, stemW, obs.h);
        if (obs.type === 1) {
          const armH = isMobile ? 8 : 11;
          ctx.fillRect(stemX - (isMobile ? 4 : 6), obsY + (isMobile ? 8 : 12), isMobile ? 4 : 6, isMobile ? 3 : 4);
          ctx.fillRect(stemX - (isMobile ? 4 : 6), obsY + (isMobile ? 4 : 5), isMobile ? 3 : 4, armH);
          ctx.fillRect(stemX + stemW, obsY + (isMobile ? 11 : 16), isMobile ? 4 : 6, isMobile ? 3 : 4);
          ctx.fillRect(stemX + stemW + (isMobile ? 1 : 2), obsY + (isMobile ? 6 : 9), isMobile ? 3 : 4, armH);
        } else {
          const armH = isMobile ? 9 : 12;
          ctx.fillRect(stemX - (isMobile ? 7 : 10), obsY + (isMobile ? 10 : 14), isMobile ? 7 : 10, isMobile ? 3 : 4);
          ctx.fillRect(stemX - (isMobile ? 7 : 10), obsY + (isMobile ? 5 : 6), isMobile ? 3 : 4, armH);
          ctx.fillRect(stemX + stemW, obsY + (isMobile ? 12 : 18), isMobile ? 7 : 10, isMobile ? 3 : 4);
          ctx.fillRect(stemX + stemW + (isMobile ? 4 : 6), obsY + (isMobile ? 7 : 10), isMobile ? 3 : 4, armH);
        }
      }

      // Dino
      const legFrame = Math.floor(s.frames / 6) % 2;
      drawDino(ctx, dinoX, s.dinoY, s.gameState === "gameover", s.isJumping, legFrame, scale);

      // Overlay hints
      if (s.gameState === "idle") {
        ctx.fillStyle = "#ffffff";
        ctx.font = isMobile ? "11px monospace" : "13px monospace";
        ctx.textAlign = "center";
        ctx.fillText(isMobile ? "▶ TAP TO RUN DINO" : "▶ CLICK OR PRESS SPACE TO RUN DINO", width / 2, isMobile ? 56 : 75);
      } else if (s.gameState === "gameover") {
        ctx.fillStyle = "#f43f5e";
        ctx.font = isMobile ? "bold 13px monospace" : "bold 15px monospace";
        ctx.textAlign = "center";
        ctx.fillText("G A M E  O V E R", width / 2, isMobile ? 50 : 65);

        ctx.fillStyle = "#00f5a0";
        ctx.font = isMobile ? "10px monospace" : "12px monospace";
        ctx.fillText(isMobile ? "↻ TAP TO RESTART" : "↻ CLICK OR PRESS SPACE TO RESTART", width / 2, isMobile ? 72 : 92);
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div
      className="hero-dino-bg"
      aria-label="Background Google Chrome Dino Runner Game"
      onTouchStart={(e) => handleTap(e.target)}
      onClick={(e) => handleTap(e.target)}
    >
      <div className="dino-bg-hud">
        <span className="dino-hud-badge">🦖 RUNNER</span>
        <span className="dino-hud-score">HI {highScore.toString().padStart(5, "0")}  {score.toString().padStart(5, "0")}</span>
      </div>
      <canvas
        ref={canvasRef}
        className="dino-bg-canvas"
      />
      <div className="dino-bg-hint">
        <span className="dino-hint-desktop"><b>[SPACE]</b> or <b>[CLICK SCREEN]</b> to Jump</span>
        <span className="dino-hint-mobile"><b>[TAP SCREEN]</b> to Jump</span>
      </div>
    </div>
  );
}

interface MiniProject {
  id: string;
  badge: string;
  title: string;
  summary: string;
  image: string;
  demoUrl: string;
  highlights: string[];
  tags: string[];
  repoUrl: string;
  architecture: string;
  stackBreakdown: { label: string; value: string }[];
  features: string[];
}

const MINI_PROJECTS: MiniProject[] = [
  {
    id: "document-intelligence-ai",
    badge: "AI · RAG WORKSPACE",
    title: "Papertrail — Document Intelligence",
    summary:
      "Private AI document workspace with Supabase Auth, PDF/CSV ingestion, pgvector indexing, streamed single-doc RAG chat with page citations, and multi-format conversion.",
    image: "./images/mini-doc-ai.svg",
    demoUrl: "https://web-blue-pi-ez3i9cvfam.vercel.app",
    highlights: [
      "Monorepo: Vue 3 + Vite web client & NestJS API",
      "Streamed RAG chat with page-level citations",
      "Multi-format converter (PDF, TXT, MD, CSV)",
    ],
    tags: ["Vue 3", "NestJS", "pgvector", "Supabase"],
    repoUrl: "https://github.com/Dhimasf-Dev/document-intelligence-ai",
    architecture:
      "Split monorepo (@adi/web + @adi/api) where Vite proxies /api to NestJS. Files are stored in an owner-scoped private Supabase Storage bucket, parsed into chunks, and queried via pgvector match_document_chunks RPC with optional Redis/BullMQ background processing.",
    stackBreakdown: [
      { label: "Frontend", value: "Vue 3, TypeScript, Vite, Pinia, TanStack Vue Query, PDF.js 6" },
      { label: "Backend API", value: "NestJS, pdfjs-dist, xlsx, mammoth, pdfkit, optional Redis + BullMQ" },
      { label: "Database & Storage", value: "Supabase Auth, Postgres + pgvector, Private Storage bucket" },
      { label: "AI Provider", value: "SerpApi Google Gemini / OpenAI-compatible API (server-side)" },
    ],
    features: [
      "In-browser PDF & CSV/sheet reader with page navigation",
      "Streamed single-document RAG Q&A with clickable page citations",
      "Structured document summaries and persistent conversation history",
      "On-demand Document Converter across PDF, TXT, Markdown, and CSV",
    ],
  },
  {
    id: "travel-planner-ai",
    badge: "AI · 3D MAP",
    title: "Travel Planner AI",
    summary:
      "AI-assisted trip planning workspace featuring a 3-step itinerary builder, diff-preview AI assistant, 3D MapLibre explore view, multi-currency budgeting, and live trip sharing.",
    image: "./images/mini-travel-ai.jpg",
    demoUrl: "https://travel-planner-ai-virid.vercel.app",
    highlights: [
      "3D/2D MapLibre GL JS map with OpenFreeMap buildings",
      "AI Change Preview before applying itinerary edits",
      "10-currency budget tracker & live flight search",
    ],
    tags: ["Next.js 15", "MapLibre 3D", "Supabase", "TanStack Query"],
    repoUrl: "https://github.com/Dhimasf-Dev/travel-planner-ai",
    architecture:
      "Next.js 15 App Router application backed by Supabase (Auth, Postgres, Realtime) and TanStack Query. Integrates MapLibre GL JS for 3D destination exploration and SerpApi for Gemini-powered itinerary diffs and live Google Flights lookup.",
    stackBreakdown: [
      { label: "Framework", value: "Next.js 15 (App Router), React 19, TypeScript" },
      { label: "State & Realtime", value: "TanStack Query, Supabase Auth, Postgres & Realtime" },
      { label: "3D Mapping", value: "MapLibre GL JS with OpenFreeMap Liberty 3D & OSM fallback" },
      { label: "AI & Search", value: "SerpApi (google_gemini, google_flights) + live FX rates" },
    ],
    features: [
      "3-step trip wizard paired with an inline AI Planner Assistant (Apply / Cancel diff preview)",
      "Day-by-day timeline editor with category costs and debounced autosave",
      "Multi-currency budget rollup (IDR default + USD, JPY, EUR, SGD, GBP, AUD, THB, MYR, KRW)",
      "Realtime collaborative share links (/share/[shareId]) and database-backed travel journal",
    ],
  },
  {
    id: "bil-splitter",
    badge: "OCR · FINTECH TOOL",
    title: "Bill Splitter (OCR)",
    summary:
      "Client-side receipt scanner & group bill splitter powered by Tesseract.js OCR (EN/ID), per-item person assignment, tax/discount deductions, and Indonesian bank/e-wallet presets.",
    image: "./images/mini-bill-splitter.jpg",
    demoUrl: "https://bil-splitter.vercel.app",
    highlights: [
      "In-browser OCR via Tesseract.js (eng + ind models)",
      "Itemized person assignment & custom deductions",
      "BCA, Mandiri, GoPay, OVO & QRIS-ready summary",
    ],
    tags: ["Next.js 16", "Tesseract.js", "Tailwind v4", "TypeScript"],
    repoUrl: "https://github.com/Dhimasf-Dev/bil-splitter",
    architecture:
      "Zero-backend client-first Next.js 16 App Router tool. Runs Tesseract.js workers directly in the browser using bundled English and Indonesian traineddata, parses receipt line items and totals, and computes per-person shares with zero server latency.",
    stackBreakdown: [
      { label: "Framework", value: "Next.js 16, React 19, TypeScript" },
      { label: "OCR Engine", value: "Tesseract.js v7 (eng.traineddata & ind.traineddata)" },
      { label: "UI & Styling", value: "Tailwind CSS v4, Lucide React, clsx, tailwind-merge" },
      { label: "UX Polish", value: "CameraScanner, ItemAssigner, PeopleManager, canvas-confetti" },
    ],
    features: [
      "Camera capture or receipt image upload with automatic line-item & total extraction",
      "Color-coded participant manager with multi-person item splitting",
      "Proportional tax, service charge, and discount/deduction calculation",
      "Preloaded Indonesian bank & e-wallet transfer details with one-tap shareable summary",
    ],
  },
];

export default function Home() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [cvOpen, setCvOpen] = useState(false);
  const [activeMini, setActiveMini] = useState<MiniProject | null>(null);

  const handlePrintCv = useCallback(() => {
    const prevTitle = document.title;
    document.title = "Dhimas_Fadhlirrahman_CV";
    window.print();
    document.title = prevTitle;
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    // Intersection observer for reveals (threshold 0 + margin so tall sections never stick hidden on iOS Safari)
    const onReveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            onReveal.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "120px 0px 120px 0px" }
    );
    root.querySelectorAll(".reveal").forEach((element) => onReveal.observe(element));

    // Parallax effect & atmosphere queries
    const starfieldContainer = root.querySelector<HTMLElement>(".starfield-container");
    const heroTrack = root.querySelector<HTMLElement>(".goonies-hero-track");
    const gooniesMid = root.querySelector<HTMLElement>(".goonies-mid");
    const gooniesBg = root.querySelector<HTMLElement>(".goonies-bg");
    const scrollCue = root.querySelector<HTMLElement>(".scroll-cue");
    const heroTitle = root.querySelector<HTMLElement>(".hero-title-wrap");
    const heroDinoBg = root.querySelector<HTMLElement>(".hero-dino-bg");
    const heroRevealed = root.querySelector<HTMLElement>(".hero-revealed");
    const progressBar = root.querySelector<HTMLElement>(".scroll-progress-bar");
    const hudVal = root.querySelector<HTMLElement>("#hud-val");
    const hudSection = root.querySelector<HTMLElement>("#hud-section");

    let targetX = 0, targetY = 0, x = 0, y = 0;
    let smoothScroll = window.scrollY;
    let frame = 0;

    const onPointer = (event: PointerEvent) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      targetY = (event.clientY / window.innerHeight - 0.5) * 2;

      const card = (event.target as HTMLElement)?.closest<HTMLElement>(".track-card, .mini-card, .stat-box");
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
      }
    };

    const animate = () => {
      frame++;
      x += (targetX - x) * 0.08;
      y += (targetY - y) * 0.08;
      const rawScroll = Math.max(0, window.scrollY);
      const scrollDiff = rawScroll - smoothScroll;
      smoothScroll = Math.abs(scrollDiff) < 0.25 ? rawScroll : smoothScroll + scrollDiff * 0.09;
      const scroll = smoothScroll;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? (scroll / maxScroll) * 100 : 0;

      if (progressBar) progressBar.style.width = `${progress}%`;
      if (hudVal) hudVal.textContent = `${Math.round(progress)}%`;

      if (hudSection) {
        if (scroll < 450) hudSection.textContent = "01 // HERO";
        else if (scroll < 1200) hudSection.textContent = "02 // MINI";
        else if (scroll < 2100) hudSection.textContent = "03 // WORK";
        else hudSection.textContent = "04 // CONTACT";
      }

      if (starfieldContainer) {
        starfieldContainer.style.transform = `translate3d(0, ${-scroll * 0.08}px, 0)`;
      }

      // The Goonies Camera Zoom & Parallax Push
      if (heroTrack) {
        const totalDist = Math.max(1, heroTrack.offsetHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, scroll / totalDist));

        // Progressive reveal: Smoothly cross-fade Dino out and hero bio/CTAs in
        const isSmall = window.innerWidth <= 860;
        const rawReveal = Math.min(1, Math.max(0, progress / (isSmall ? 0.48 : 0.36)));
        const revealProgress = 1 - Math.pow(1 - rawReveal, 2);

        if (heroTitle) {
          const titleOffset = (1 - revealProgress) * (isSmall ? 18 : 36);
          heroTitle.style.transform = `translate3d(0, ${titleOffset}px, 0)`;
        }

        if (heroDinoBg) {
          const gameOpacity = Math.max(0, 1 - rawReveal * 1.8);
          heroDinoBg.style.opacity = `${gameOpacity}`;
          heroDinoBg.style.transform = `translate3d(0, ${progress * (isSmall ? 24 : 45)}px, 0)`;
          heroDinoBg.style.pointerEvents = gameOpacity > 0.3 ? "auto" : "none";
        }

        if (heroRevealed) {
          const revealedOffset = (1 - revealProgress) * (isSmall ? 20 : 32);
          heroRevealed.style.opacity = `${revealProgress}`;
          heroRevealed.style.transform = `translate3d(0, ${revealedOffset}px, 0)`;
          heroRevealed.style.pointerEvents = revealProgress > 0.55 ? "auto" : "none";
        }

        // Midground Camera Push (subtle on mobile so typography stays crisp)
        if (gooniesMid) {
          const diveProgress = Math.max(0, (progress - 0.6) / 0.4);
          const midScale = 1 + diveProgress * (isSmall ? 0.08 : 0.22);
          const midOpacity = diveProgress > 0.65 ? Math.max(0.25, 1 - (diveProgress - 0.65) * 1.8) : 1;
          const px = isSmall ? 0 : x * 12;
          const py = isSmall ? 0 : y * 12;
          gooniesMid.style.transform = `translate3d(${px}px, ${py}px, 0) scale3d(${midScale}, ${midScale}, 1)`;
          gooniesMid.style.opacity = `${midOpacity}`;
        }

        // Deep Horizon Parallax
        if (gooniesBg) {
          const bgScale = 1 + progress * 0.14;
          gooniesBg.style.transform = `translate3d(0, ${progress * 70}px, 0) scale3d(${bgScale}, ${bgScale}, 1)`;
        }

        // Scroll Cue Fade
        if (scrollCue) {
          scrollCue.style.opacity = `${Math.max(0, 1 - progress * 5)}`;
        }
      }

      // Continuous Scroll Parallax: Crisp GPU-composited depth glide (no blur)
      const parallaxItems = root.querySelectorAll<HTMLElement>(".scroll-parallax-item");
      const vh = window.innerHeight;
      const viewCenter = vh / 2;
      const maxDist = vh * 0.68;
      const isMobileView = window.innerWidth <= 640;

      parallaxItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom > -100 && rect.top < vh + 100) {
          const elCenter = rect.top + rect.height / 2;
          const signed = Math.max(-1, Math.min(1, (elCenter - viewCenter) / maxDist));
          const linear = Math.max(0, 1 - Math.abs(signed));
          const factor = linear * linear * (3 - 2 * linear);

          const opacity = 0.72 + 0.28 * factor;
          const scale = 0.975 + 0.025 * factor;
          const yOffset = signed * (isMobileView ? 10 : 14);

          el.style.opacity = `${opacity}`;
          el.style.transform = `translate3d(0, ${yOffset}px, 0) scale3d(${scale}, ${scale}, 1)`;
        }
      });

      frame = window.requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onPointer);
    animate();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCvOpen(false);
        setActiveMini(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    // Auto-scroll blurry/offset card to sharp non-blurry center on click
    const onCardClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("button, a, input, select, textarea, [role='switch']")) {
        return;
      }

      const item = target.closest<HTMLElement>(".scroll-parallax-item");
      if (item) {
        const rect = item.getBoundingClientRect();
        const vh = window.innerHeight;
        const elCenter = rect.top + rect.height / 2;
        const viewCenter = vh / 2;
        const dist = Math.abs(elCenter - viewCenter);

        // If currently offset / blurred, glide it smoothly to center
        if (dist > 45) {
          item.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    };

    root.addEventListener("click", onCardClick);

    return () => {
      window.cancelAnimationFrame(frame);
      onReveal.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("keydown", onKeyDown);
      root.removeEventListener("click", onCardClick);
    };
  }, []);

  return (
    <div ref={pageRef}>
      <div className="grain"></div>
      <div className="scroll-progress-bar"></div>

      {/* Deep Space Retro Starfield Background on Pure Pitch Black */}
      <StarfieldBackground />

      {/* Navigation */}
      <header className="wrap nav">
        <nav className="navlinks">
          <a href="#mini-projects">Mini Projects</a>
          <a href="#work">Work</a>
          <a href="#contact">Contact</a>
          <button
            type="button"
            className="nav-cv-btn"
            onClick={() => setCvOpen(true)}
            aria-label="Open Curriculum Vitae"
          >
            Show CV
          </button>
        </nav>
      </header>

      <main id="top">
        {/* ================= THE GOONIES 3D CAMERA PARALLAX STAGE ================= */}
        <div className="goonies-hero-track">
          <div className="goonies-sticky">
            <div className="goonies-camera">
              {/* Layer 1: Background & Perspective Grid */}
              <div className="goonies-bg">
                <div className="goonies-grid-mesh"></div>
              </div>

              {/* Background Ambient Google Chrome Dino Runner */}
              <DinoRunner />

              {/* Layer 2: Midground Hero Presentation */}
              <div className="goonies-mid">
                <div className="goonies-hero-inner hero-copy">
                  <div className="hero-title-wrap">
                    <h1>
                      Software<br />
                      <span className="gradient-text">Engineer</span>
                    </h1>
                  </div>

                  {/* Revealed Hero Content on Scroll */}
                  <div className="hero-revealed">
                    <p className="intro">
                      5+ years building fast, scalable web apps and AI-powered tools with{" "}
                      <strong>React, Next.js, Vue 3, TypeScript, and NestJS</strong>.
                    </p>

                    <div className="hero-cta-group">
                      <a className="cta-primary" href="#work">
                        Explore work <b>↘</b>
                      </a>
                      <button
                        type="button"
                        className="cta-ghost"
                        onClick={() => setCvOpen(true)}
                      >
                        Show CV
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Scroll Cue */}
              <div className="scroll-cue">
                <div className="scroll-cue-mouse"></div>
                <span>SCROLL TO DIVE IN</span>
              </div>
            </div>
          </div>
        </div>

        {/* Mini Projects Section */}
        <section id="mini-projects" className="mini-section">
          <div className="section-glow-line"></div>
          <div className="wrap">
            <div className="sectionhead scroll-parallax-item reveal">
              <div>
                <div className="eyebrow">01 — Mini Projects</div>
                <h2>
                  Focused <em>experiments &amp; tools.</em>
                </h2>
              </div>
            </div>

            <div className="mini-grid reveal">
              {MINI_PROJECTS.map((project) => (
                <article key={project.id} className="mini-card scroll-parallax-item">
                  <div>
                    <div className="mini-card-head">
                      <span className="mini-badge">{project.badge}</span>
                      <div className="mini-head-links">
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mini-link"
                          aria-label={`Open ${project.title} live demo`}
                        >
                          Live Demo ↗
                        </a>
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mini-link"
                          aria-label={`Open ${project.title} on GitHub`}
                        >
                          GitHub ↗
                        </a>
                      </div>
                    </div>
                    <div className="mini-thumb">
                      <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mini-thumb-demo"
                      >
                        Live Demo ↗
                      </a>
                    </div>
                    <h4>{project.title}</h4>
                    <p>{project.summary}</p>
                    <ul className="mini-highlights">
                      {project.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="mini-card-foot">
                    <div className="mini-card-tags">
                      {project.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="mini-inspect-btn"
                      onClick={() => setActiveMini(project)}
                    >
                      Details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Selected Work Section */}
        <section id="work" className="projects">
          <div className="section-glow-line"></div>
          <div className="wrap">
            <div className="sectionhead scroll-parallax-item reveal">
              <div>
                <div className="eyebrow">02 — Featured Work</div>
                <h2>
                  Selected <em>production work.</em>
                </h2>
              </div>
            </div>

            <div className="track-list reveal">
              {/* Record 1: Boost */}
              <div className="track-card scroll-parallax-item">
                <div>
                  <div className="track-card-head">
                    <div>
                      <div className="track-company-pill">
                        <span>●</span> Boost
                      </div>
                      <div className="track-role-company">
                        TechOps Platform &amp; Automation
                      </div>
                    </div>
                    <div className="track-period-badge">2026 – Present</div>
                  </div>

                  <p className="track-overview">
                    Real-time TechOps observability dashboard for transaction telemetry and database health, paired with
                    automated Playwright E2E testing pipelines.
                  </p>
                </div>

                <div className="track-meta-foot">
                  <div className="tags" style={{ marginTop: 0 }}>
                    <span>Next.js SSR</span>
                    <span>TypeScript</span>
                    <span>Playwright</span>
                    <span>Tailwind</span>
                  </div>
                </div>
              </div>

              {/* Record 2: Tiket */}
              <div className="track-card scroll-parallax-item">
                <div>
                  <div className="track-card-head">
                    <div>
                      <div className="track-company-pill">
                        <span>●</span> PT Tiket Digital Raya
                      </div>
                      <div className="track-role-company">
                        Ticket Booking &amp; Admin
                      </div>
                    </div>
                    <div className="track-period-badge">2025 – 2026</div>
                  </div>

                  <p className="track-overview">
                    High-traffic booking platform and admin dashboard with bundle optimization and a shared React component
                    library that cut UI delivery time by 40%.
                  </p>
                </div>

                <div className="track-meta-foot">
                  <div className="tags" style={{ marginTop: 0 }}>
                    <span>React.js</span>
                    <span>Next.js</span>
                    <span>TypeScript</span>
                    <span>Design System</span>
                  </div>
                </div>
              </div>

              {/* Record 3: Qoin */}
              <div className="track-card scroll-parallax-item">
                <div>
                  <div className="track-card-head">
                    <div>
                      <div className="track-company-pill">
                        <span>●</span> PT Qoin Digital Indonesia
                      </div>
                      <div className="track-role-company">
                        Multi-Tenant SaaS Dashboards
                      </div>
                    </div>
                    <div className="track-period-badge">2022 – 2025</div>
                  </div>

                  <p className="track-overview">
                    Responsive SaaS interfaces and standardized reusable UI systems powered by React Query, Zustand, and
                    Redux Toolkit across product squads.
                  </p>
                </div>

                <div className="track-meta-foot">
                  <div className="tags" style={{ marginTop: 0 }}>
                    <span>Next.js</span>
                    <span>TypeScript</span>
                    <span>Zustand</span>
                    <span>React Query</span>
                  </div>
                </div>
              </div>

              {/* Record 4: Earlier Fullstack */}
              <div className="track-card scroll-parallax-item">
                <div>
                  <div className="track-card-head">
                    <div>
                      <div className="track-company-pill">
                        <span>●</span> AEN Murtic &amp; Fullstack
                      </div>
                      <div className="track-role-company">
                        Web Portals &amp; REST APIs
                      </div>
                    </div>
                    <div className="track-period-badge">2020 – 2022</div>
                  </div>

                  <p className="track-overview">
                    Delivered Hijooin.com, enterprise investigation tracking, HRIS modules, and .NET REST API sync
                    pipelines between POS and Magento.
                  </p>
                </div>

                <div className="track-meta-foot">
                  <div className="tags" style={{ marginTop: 0 }}>
                    <span>Next.js</span>
                    <span>React.js</span>
                    <span>.NET Core</span>
                    <span>REST APIs</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="contact">
          <div className="section-glow-line"></div>
          <div className="wrap">
            <div className="eyebrow">03 — Connect &amp; Contact</div>
            <div className="contact-inner scroll-parallax-item">
              <h2>
                Get in <em>touch.</em>
              </h2>
              <div className="contact-links">
                <a href="mailto:dhimasf98@gmail.com" className="contact-pill">
                  <span>✉</span> EMAIL ↗
                </a>
                <a href="https://wa.me/6285156338334" target="_blank" rel="noreferrer" className="contact-pill">
                  <span>💬</span> WHATSAPP ↗
                </a>
                <a href="https://github.com/Dhimasf-Dev" target="_blank" rel="noreferrer" className="contact-pill">
                  <span>⌘</span> GITHUB ↗
                </a>
                <a href="https://linkedin.com/in/dhimas-fadhlirrahman-b74526219" target="_blank" rel="noreferrer" className="contact-pill">
                  <span>💼</span> LINKEDIN ↗
                </a>
              </div>
            </div>
            <footer className="footer">
              <span>© 2026 · PORTFOLIO</span>
              <a href="#top" style={{ color: "var(--accent)" }}>BACK TO TOP ↑</a>
              <span>INDONESIA · OPEN TO REMOTE</span>
            </footer>
          </div>›
        </section>
        {/* Scroll HUD Floating Indicator */}
        <div className="scroll-hud">
          <span className="scroll-hud-dot"></span>
          <span id="hud-section">01 // HERO</span>
          <span>•</span>
          <span className="val" id="hud-val">0%</span>
        </div>
      </main>

      {/* ================= MINI PROJECT DETAIL MODAL ================= */}
      <div
        className={`cv-modal-backdrop ${activeMini ? "open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setActiveMini(null);
        }}
        role="dialog"
        aria-modal="true"
        aria-label={activeMini ? `${activeMini.title} details` : "Mini project details"}
      >
        {activeMini && (
          <div className="cv-modal">
            <button
              type="button"
              className="cv-close-btn"
              onClick={() => setActiveMini(null)}
              aria-label="Close project details"
            >
              ✕
            </button>

            <div className="cv-header">
              <span className="mini-badge" style={{ display: "inline-block", marginBottom: 10 }}>
                {activeMini.badge}
              </span>
              <h3>{activeMini.title}</h3>
              <div className="cv-title-role">{activeMini.summary}</div>

              <div className="cv-actions">
                <a
                  href={activeMini.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-cv-download"
                >
                  Live Demo ↗
                </a>
                <a
                  href={activeMini.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-cv-print"
                >
                  View Repository ↗
                </a>
              </div>
            </div>

            <div className="mini-modal-preview">
              <img src={activeMini.image} alt={`${activeMini.title} preview`} />
            </div>

            <div className="cv-body-section">
              <div className="cv-section-title">Architecture</div>
              <p style={{ fontSize: 13, lineHeight: 1.7, color: "#c8cabf", margin: 0 }}>
                {activeMini.architecture}
              </p>
            </div>

            <div className="cv-body-section">
              <div className="cv-section-title">Tech Stack</div>
              <div className="mini-modal-grid">
                {activeMini.stackBreakdown.map((item) => (
                  <div key={item.label} className="mini-modal-stack-box">
                    <div className="mini-modal-stack-label">{item.label}</div>
                    <div className="mini-modal-stack-val">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="cv-body-section" style={{ marginBottom: 0 }}>
              <div className="cv-section-title">Key Capabilities</div>
              <ul className="cv-bullets">
                {activeMini.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* ================= CURRICULUM VITAE MODAL ================= */}
      <div
        className={`cv-modal-backdrop cv-sheet-backdrop ${cvOpen ? "open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setCvOpen(false);
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Software Engineer Curriculum Vitae"
      >
        <div className="cv-modal">
          <button
            type="button"
            className="cv-close-btn"
            onClick={() => setCvOpen(false)}
            aria-label="Close CV Modal"
          >
            ✕
          </button>

          <table className="cv-print-table">
            <thead className="cv-print-head-spacer" aria-hidden="true">
              <tr>
                <td />
              </tr>
            </thead>
            <tfoot className="cv-print-foot-spacer" aria-hidden="true">
              <tr>
                <td />
              </tr>
            </tfoot>
            <tbody className="cv-print-body">
              <tr className="cv-print-row">
                <td className="cv-print-cell">
                  <div className="cv-header">
                    <h3>DHIMAS FADHLIRRAHMAN</h3>
                    <div className="cv-title-role">Software Engineer · Frontend Developer · Full-Stack · AI Systems</div>
                    <div style={{ font: "11px var(--mono)", color: "var(--muted)", lineHeight: 1.6 }}>
                      Indonesia &nbsp;•&nbsp;{" "}
                      <a href="mailto:dhimasf98@gmail.com" style={{ color: "var(--ink-secondary)", textDecoration: "underline" }}>
                        Email
                      </a>{" "}
                      &nbsp;•&nbsp;{" "}
                      <a
                        href="https://github.com/Dhimasf-Dev"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "var(--ink-secondary)", textDecoration: "underline" }}
                      >
                        GitHub
                      </a>{" "}
                      &nbsp;•&nbsp;{" "}
                      <a
                        href="https://linkedin.com/in/dhimas-fadhlirrahman-b74526219"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "var(--ink-secondary)", textDecoration: "underline" }}
                      >
                        LinkedIn
                      </a>{" "}
                      &nbsp;•&nbsp;{" "}
                      <a
                        href="https://dhimasf-dev.github.io/profile/"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "var(--ink-secondary)", textDecoration: "underline" }}
                      >
                        Portfolio
                      </a>
                    </div>

                    <div className="cv-actions">
                      <button
                        type="button"
                        className="btn-cv-download"
                        onClick={handlePrintCv}
                      >
                        <span>⬇</span> Download CV (PDF)
                      </button>
                      <button
                        type="button"
                        className="btn-cv-print"
                        onClick={handlePrintCv}
                      >
                        <span>🖨</span> Print / Save View
                      </button>
                    </div>
                  </div>

                  {/* CV Section 1: Summary */}
                  <div className="cv-body-section">
                    <div className="cv-section-title">Summary</div>
                    <p style={{ fontSize: 13, lineHeight: 1.7, color: "#c8cabf", margin: 0 }}>
                      Results-driven Software Engineer with over 5 years of experience building high-performance, scalable web
                      applications and AI-powered tools using React.js, Next.js, Vue 3, TypeScript, and NestJS. Proven track
                      record of optimizing front-end performance, reducing development timelines by up to 40%, and delivering
                      resilient internal systems, SaaS dashboards, and RAG/OCR workflows.
                    </p>
                  </div>

                  {/* CV Section 2: Experience */}
                  <div className="cv-body-section">
                    <div className="cv-section-title">Experience</div>

                    <div className="cv-item">
                      <div className="cv-item-header">
                        <span className="cv-item-title">
                          Frontend Developer — PT Creative Mobile Adventure (Boost)
                        </span>
                        <span className="cv-item-date">Feb 2026 – Present</span>
                      </div>
                      <ul className="cv-bullets">
                        <li>
                          Architected and maintained a comprehensive TechOps dashboard to monitor real-time transaction
                          activity, database health, and operational logs, significantly enhancing system visibility and incident
                          response times.
                        </li>
                        <li>
                          Engineered and deployed an end-to-end testing suite with Playwright, elevating deployment reliability
                          and cutting manual QA overhead.
                        </li>
                        <li>
                          Developed robust automation scripts to streamline internal operational workflows, ensuring cross-platform
                          data integrity and UI consistency.
                        </li>
                        <li>
                          Leveraged Next.js SSR capabilities and strict TypeScript implementations to deliver highly resilient and
                          maintainable internal tools.
                        </li>
                      </ul>
                    </div>

                    <div className="cv-item">
                      <div className="cv-item-header">
                        <span className="cv-item-title">Frontend Developer — PT Tiket Digital Raya</span>
                        <span className="cv-item-date">May 2025 – Feb 2026</span>
                      </div>
                      <ul className="cv-bullets">
                        <li>
                          Engineered the frontend development of a scalable Web Ticket Booking platform and Web Admin Dashboard
                          designed for high-traffic readiness.
                        </li>
                        <li>
                          Refactored core platform modules, optimizing bundle size and API calls to achieve significantly faster
                          load performance.
                        </li>
                        <li>
                          Designed and built a scalable internal component library using React and TypeScript, accelerating UI
                          feature delivery by 40% across engineering teams.
                        </li>
                        <li>
                          Implemented responsive and accessible UI components aligned with the company’s design system.
                        </li>
                      </ul>
                    </div>

                    <div className="cv-item">
                      <div className="cv-item-header">
                        <span className="cv-item-title">Frontend Developer — PT Qoin Digital Indonesia</span>
                        <span className="cv-item-date">May 2022 – May 2025</span>
                      </div>
                      <ul className="cv-bullets">
                        <li>
                          Developed high-performing SaaS dashboards using Next.js, React.js, and TypeScript, delivering adaptive
                          and fully responsive user interfaces.
                        </li>
                        <li>
                          Created a standardized reusable design system that accelerated modular feature rollout across product teams.
                        </li>
                        <li>
                          Optimized data-fetching architecture and established Git collaboration standards to increase team efficiency
                          and code quality.
                        </li>
                        <li>Collaborated with UI/UX teams to implement web designs effectively.</li>
                      </ul>
                    </div>

                    <div className="cv-item">
                      <div className="cv-item-header">
                        <span className="cv-item-title">
                          Freelance Frontend Developer — PT AEN Murtic Zaya Grup
                        </span>
                        <span className="cv-item-date">May 2022 – Dec 2022</span>
                      </div>
                      <ul className="cv-bullets">
                        <li>
                          Engineered the user interface for Hijooin.com and the Hijooin Management System leveraging Next.js and React.js.
                        </li>
                        <li>
                          Boosted web performance and resolved critical production bugs to ensure successful product launch readiness.
                        </li>
                      </ul>
                    </div>

                    <div className="cv-item">
                      <div className="cv-item-header">
                        <span className="cv-item-title">
                          Fullstack Developer — PT Akselerasi Teknologi Investama
                        </span>
                        <span className="cv-item-date">Jun 2021 – Apr 2022</span>
                      </div>
                      <ul className="cv-bullets">
                        <li>
                          Built and deployed the Electronic Management Penyidik system using React.js and TypeScript.
                        </li>
                        <li>
                          Developed robust .NET REST APIs to automate seamless data synchronization between Casier App and Magento.
                        </li>
                      </ul>
                    </div>

                    <div className="cv-item">
                      <div className="cv-item-header">
                        <span className="cv-item-title">Fullstack Developer — PT Pro Int Dinamika</span>
                        <span className="cv-item-date">Sep 2020 – May 2021</span>
                      </div>
                      <ul className="cv-bullets">
                        <li>Built and maintained core HRIS modules using .NET backends and React frontends.</li>
                        <li>Implemented new HR features based on user and business requirements.</li>
                      </ul>
                    </div>
                  </div>

                  {/* CV Section 3: Technical Skills */}
                  <div className="cv-body-section">
                    <div className="cv-section-title">Skills &amp; Tech Stack</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", fontSize: 13, color: "#b7b9ab" }}>
                      <div>
                        <strong style={{ color: "var(--ink)", display: "block", marginBottom: 3 }}>Frontend:</strong>
                        React.js, Next.js, Vue 3, Vite, TypeScript, JavaScript (ES6+), HTML5, CSS3
                      </div>
                      <div>
                        <strong style={{ color: "var(--ink)", display: "block", marginBottom: 3 }}>Styling &amp; State:</strong>
                        Tailwind CSS, MUI, Styled Components, Redux Toolkit, Zustand, Pinia, MapLibre GL JS
                      </div>
                      <div>
                        <strong style={{ color: "var(--ink)", display: "block", marginBottom: 3 }}>Data Fetching &amp; AI:</strong>
                        TanStack Query, Axios, REST API, RAG (pgvector), Tesseract.js OCR, SerpApi Gemini, Cursor, Prompt-driven workflows
                      </div>
                      <div>
                        <strong style={{ color: "var(--ink)", display: "block", marginBottom: 3 }}>Backend, Tools &amp; Practices:</strong>
                        Supabase (Auth, Postgres, Realtime, Storage), NestJS, Redis/BullMQ, PDF.js, Docker, Git, GitHub, GitLab, Vercel, CI/CD, Playwright, Agile/Scrum
                      </div>
                    </div>
                  </div>

                  {/* CV Section 4: Education & Certifications */}
                  <div className="cv-body-section" style={{ marginBottom: 0 }}>
                    <div className="cv-section-title">Education &amp; Certifications</div>
                    <div className="cv-item">
                      <div className="cv-item-header">
                        <span className="cv-item-title">Universitas Jenderal Soedirman</span>
                        <span className="cv-item-date">2015 – 2019</span>
                      </div>
                      <div className="cv-item-sub">International Business (GPA 3.3)</div>
                    </div>
                    <div className="cv-item">
                      <div className="cv-item-header">
                        <span className="cv-item-title">Purwadhika Digital Technology School</span>
                        <span className="cv-item-date">Completed</span>
                      </div>
                      <div className="cv-item-sub">Web &amp; Mobile Development Bootcamp</div>
                    </div>
                    <div className="cv-item">
                      <div className="cv-item-header">
                        <span className="cv-item-title">Frontend Development Libraries</span>
                        <span className="cv-item-date">Issued Nov 2026</span>
                      </div>
                      <div className="cv-item-sub">freeCodeCamp · Credential ID: dhimasf-dev-felv9</div>
                    </div>
                    <div className="cv-item">
                      <div className="cv-item-header">
                        <span className="cv-item-title">Claude Academy: Building effective human-agent teams (beta)</span>
                        <span className="cv-item-date">Issued Nov 2026</span>
                      </div>
                      <div className="cv-item-sub">Anthropic · Credential ID: e3e0318ded522064bc0cf2301cc26810</div>
                    </div>
                    <div className="cv-item" style={{ marginBottom: 0 }}>
                      <div className="cv-item-header">
                        <span className="cv-item-title">Legacy Responsive Web Design V8</span>
                        <span className="cv-item-date">Issued Jan 2025</span>
                      </div>
                      <div className="cv-item-sub">freeCodeCamp · Credential ID: dhimasf-dev-rwd</div>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
