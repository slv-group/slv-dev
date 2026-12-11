import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  Instagram,
  Lock,
  Mail,
  MapPin,
  Phone,
  Rocket,
  ShieldCheck,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import slvHeroDesktop from "@/assets/videos/slv_green_4k_desktop.mp4";
import slvHeroMobile from "@/assets/videos/slv_green_4k_mobile.mp4";
import slvPoster from "@/assets/slv-poster.png";
import slvLogoLight from "@/assets/SLV_Group_Logo_light.png";

/* ════════════════════════════════════════════════════════════════════════
   SLV GROUP — WEBSITE LAUNCH SEQUENCE
   1. 3…2…1 countdown  2. Curtain raiser  3. Website launch
   4. 20 years of trust  5. Website walkthrough  6. Get in touch

   Event operator controls
   - Click "Launch Website" (or press Enter / Space) to start.
   - M = mute / unmute, F = fullscreen, R = restart.
   - Total length can be set from the URL without code changes:
       /launch?duration=90   → whole sequence ≈ 90 seconds
     (the countdown stays fixed; every other scene stretches or shrinks
      in proportion. Without it, Get in Touch appears at ≈ 65s.)
   - /launch?autostart=1 starts by itself (handy for screen recording).
   The last scene (Get in Touch) holds on screen until the page is closed.
   ════════════════════════════════════════════════════════════════════════ */

const SITE_URL = "https://www.slvgroup.co.in/";
const SITE_LABEL = "www.slvgroup.co.in";
const LAUNCH_DATE_LABEL = "01 NOV 2026";

/** Base scene lengths in ms (scaled by ?duration=). */
const BASE_TIMING = {
  countdownStep: 1150, // each of 3 … 2 … 1
  countdownTail: 450,
  curtain: 5200,
  launch: 9500,
  trust: 9000,
  walkPage: 6200, // per page in the walkthrough
  contactMin: 10000, // only used to size ?duration=
};

/** Pages shown in the walkthrough (all same-origin, loaded live). */
const WALK_PAGES = [
  {
    path: "/",
    name: "Home",
    caption: "Ongoing projects, our heritage and the SLV promise at a glance",
  },
  {
    path: "/projects",
    name: "Projects",
    caption: "Every ongoing, upcoming and completed project, with smart filters",
  },
  {
    path: "/about",
    name: "Our Story",
    caption: "Two decades of building homes and trust since 2007",
  },
  {
    path: "/buyers-guide",
    name: "Buyer's Guide",
    caption: "EMI calculator, FAQs and step-by-step help for home buyers",
  },
  {
    path: "/nri-corner",
    name: "NRI Corner",
    caption: "Dedicated support for NRIs investing back home",
  },
  {
    path: "/contact",
    name: "Contact Us",
    caption: "Call, email, WhatsApp or book a site visit in a click",
  },
] as const;

const CONTACT = {
  phones: ["+91 98595 95939", "+91 94598 23444"],
  email: "info@slvgroup.co.in",
  address: "SLV Tummala Complex, Gunadala, Inner Ring Road, Vijayawada – 520004",
  instagram: "@slvgroup_official",
};

/** Width the live pages are rendered at inside the browser frame (desktop layout). */
const FRAME_VIEWPORT_W = 1440;

export const Route = createFileRoute("/launch")({
  head: () => ({
    meta: [
      { title: "SLV Group — New Website Launch" },
      {
        name: "description",
        content:
          "Official launch of the new SLV Group website. Celebrating 20 years of trust in real estate across Andhra Pradesh.",
      },
      { property: "og:title", content: "SLV Group — New Website Launch" },
      {
        property: "og:description",
        content:
          "Celebrating 20 Years of Trust. Explore SLV Group's residential gated communities, apartments and plotted developments.",
      },
      { property: "og:image", content: "https://www.slvgroup.co.in/og/launch.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      // One-off launch event page: keep it out of search results.
      { name: "robots", content: "noindex, follow" },
    ],
    links: [{ rel: "canonical", href: "https://www.slvgroup.co.in/launch" }],
  }),
  component: LaunchPage,
});

export type LaunchScene =
  "idle" | "countdown" | "curtain" | "launch" | "trust" | "walkthrough" | "contact";

type Timing = ReturnType<typeof buildTiming>;

function buildTiming(targetSeconds?: number) {
  const countdown = BASE_TIMING.countdownStep * 3 + BASE_TIMING.countdownTail;
  const flexBase =
    BASE_TIMING.curtain +
    BASE_TIMING.launch +
    BASE_TIMING.trust +
    BASE_TIMING.walkPage * WALK_PAGES.length +
    BASE_TIMING.contactMin;
  let k = 1;
  if (targetSeconds && Number.isFinite(targetSeconds) && targetSeconds > 0) {
    k = Math.min(6, Math.max(0.55, (targetSeconds * 1000 - countdown) / flexBase));
  }
  return {
    countdownStep: BASE_TIMING.countdownStep,
    countdown,
    curtain: Math.round(BASE_TIMING.curtain * k),
    launch: Math.round(BASE_TIMING.launch * k),
    trust: Math.round(BASE_TIMING.trust * k),
    walkPage: Math.round(BASE_TIMING.walkPage * k),
  };
}

/* ── Synthesised sound design (Web Audio, no files needed) ─────────────── */

function createSoundKit(ctx: AudioContext, master: GainNode) {
  const noise = (sec: number) => {
    const len = Math.max(1, Math.floor(ctx.sampleRate * sec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  };

  const boom = (at = 0, freq = 140, level = 0.5, len = 0.6) => {
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(32, t + len * 0.85);
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + len + 0.05);

    const n = ctx.createBufferSource();
    n.buffer = noise(0.22);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 1400;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(level * 0.7, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    n.connect(f).connect(ng).connect(master);
    n.start(t);
  };

  const tick = (at = 0, freq = 1800, level = 0.12) => {
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.2);
  };

  const whoosh = (at = 0, dur = 2.6, level = 0.28) => {
    const t = ctx.currentTime + at;
    const n = ctx.createBufferSource();
    n.buffer = noise(dur);
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 0.9;
    f.frequency.setValueAtTime(250, t);
    f.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.55);
    f.frequency.exponentialRampToValueAtTime(500, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(level, t + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    n.connect(f).connect(g).connect(master);
    n.start(t);
  };

  const whistle = (at = 0) => {
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(550, t);
    o.frequency.exponentialRampToValueAtTime(3000, t + 0.45);
    f.type = "bandpass";
    f.Q.value = 4.5;
    f.frequency.setValueAtTime(1100, t);
    f.frequency.exponentialRampToValueAtTime(3200, t + 0.45);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
    o.connect(f).connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.5);
  };

  const crackles = (at: number, span: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const t = ctx.currentTime + at + Math.random() * span;
      const d = 0.015 + Math.random() * 0.025;
      const n = ctx.createBufferSource();
      n.buffer = noise(d);
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 1800 + Math.random() * 4000;
      f.Q.value = 2.5 + Math.random() * 2.5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.08 + Math.random() * 0.1, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      n.connect(f).connect(g).connect(master);
      n.start(t);
    }
  };

  /** Warm major chord swell. */
  const swell = (at = 0, dur = 4, level = 0.07, root = 196) => {
    const t = ctx.currentTime + at;
    [1, 1.25, 1.5, 2, 2.5].forEach((ratio, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = i % 2 ? "triangle" : "sine";
      o.frequency.value = root * ratio;
      o.detune.value = (Math.random() - 0.5) * 8;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(level / (1 + i * 0.4), t + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + dur + 0.1);
    });
  };

  const fireworksShow = (durSec: number) => {
    whistle(0);
    boom(0.45, 155, 0.5);
    boom(0.9, 135, 0.45);
    for (let t = 1.8; t < durSec - 0.5; t += 1.1 + Math.random() * 0.6) {
      if (Math.random() > 0.4) whistle(t - 0.4);
      boom(t, 125 + Math.random() * 35, 0.3 + Math.random() * 0.15);
    }
    crackles(0.5, Math.max(1, durSec - 1), Math.round(durSec * 4));
  };

  return { boom, tick, whoosh, swell, fireworksShow };
}

/* ── Fireworks canvas engine ───────────────────────────────────────────── */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
  decay: number;
  trail: { x: number; y: number }[];
}

const FIREWORK_COLORS = [
  "#ffd700",
  "#fff2d6",
  "#ffc233",
  "#ffffff",
  "#e6a835",
  "#5b8cff",
  "#fef9e7",
];

function runFireworks(
  canvas: HTMLCanvasElement,
  durationMs: number,
  lite: boolean,
  registerTimeout: (id: ReturnType<typeof setTimeout>) => void,
  frameRef: { current: number | null },
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const particles: Particle[] = [];

  const burst = (xr: number, yr: number, count: number, spread = 1) => {
    const n = lite ? Math.floor(count * 0.6) : count;
    const x = canvas.width * xr;
    const y = canvas.height * yr;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (Math.random() * 8.5 + 2) * spread;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        alpha: 1,
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
        size: Math.random() * 2.6 + 1.3,
        decay: Math.random() * 0.012 + 0.007,
        trail: [],
      });
    }
  };

  // Opening salvo, then random bursts until the end.
  burst(0.22, 0.32, 120, 1.05);
  burst(0.78, 0.32, 120, 1.05);
  registerTimeout(setTimeout(() => burst(0.5, 0.16, 150, 1.25), 600));
  for (let t = 1400; t < durationMs - 1200; t += 900 + Math.random() * 700) {
    const xr = 0.12 + Math.random() * 0.76;
    const yr = 0.12 + Math.random() * 0.25;
    const big = Math.random() > 0.7;
    registerTimeout(setTimeout(() => burst(xr, yr, big ? 140 : 95, big ? 1.2 : 1), t));
  }

  let running = true;
  registerTimeout(setTimeout(() => (running = false), durationMs));

  const render = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 4) p.trail.shift();
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.085;
      p.vx *= 0.985;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let t = 1; t < p.trail.length; t++) ctx.lineTo(p.trail[t].x, p.trail[t].y);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = p.alpha * 0.35;
        ctx.lineWidth = p.size * 0.6;
        ctx.stroke();
      }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (running || particles.length > 0) {
      frameRef.current = requestAnimationFrame(render);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frameRef.current = null;
    }
  };
  render();
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ════════════════════════════════════════════════════════════════════════ */

export function LaunchPage() {
  const [scene, setScene] = useState<LaunchScene>("idle");
  const [countNum, setCountNum] = useState(3);
  const [walkIdx, setWalkIdx] = useState(0);
  const [trustCount, setTrustCount] = useState(0);
  const [typedUrl, setTypedUrl] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [muted, setMuted] = useState(false);
  const [framesMounted, setFramesMounted] = useState(0);
  const [frameScale, setFrameScale] = useState(0.5);
  const [timing, setTiming] = useState<Timing>(() => buildTiming());

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameViewportRef = useRef<HTMLDivElement | null>(null);
  const iframeRefs = useRef<(HTMLIFrameElement | null)[]>([]);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const fwFrameRef = useRef<number | null>(null);
  const scrollFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const soundRef = useRef<ReturnType<typeof createSoundKit> | null>(null);
  const startedRef = useRef(false);
  const mutedRef = useRef(false);

  const later = useCallback((fn: () => void, ms: number) => {
    timeoutsRef.current.push(setTimeout(fn, ms));
  }, []);

  /* Responsive + URL options */
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    setIsMobile(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);

    const params = new URLSearchParams(window.location.search);
    const dur = Number(params.get("duration"));
    if (dur > 0) setTiming(buildTiming(dur));
    return () => mq.removeEventListener("change", onChange);
  }, []);

  /* Cleanup on unmount */
  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach(clearTimeout);
      if (fwFrameRef.current) cancelAnimationFrame(fwFrameRef.current);
      if (scrollFrameRef.current) cancelAnimationFrame(scrollFrameRef.current);
      try {
        audioCtxRef.current?.close();
      } catch {
        /* ignore */
      }
    };
  }, []);

  /* Preload the live website pages in the background while the start screen waits */
  useEffect(() => {
    // Keeps loading through the show too, so every page is ready before the walkthrough.
    if (scene === "contact") return;
    if (framesMounted >= WALK_PAGES.length) return;
    const id = setTimeout(
      () => setFramesMounted((n) => Math.min(WALK_PAGES.length, n + 1)),
      framesMounted === 0 ? 900 : 1600,
    );
    return () => clearTimeout(id);
  }, [scene, framesMounted]);

  /* Keep the scaled-down site preview matched to the browser frame size */
  useEffect(() => {
    const el = frameViewportRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      if (w > 0) setFrameScale(w / FRAME_VIEWPORT_W);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Mute toggling works live */
  useEffect(() => {
    mutedRef.current = muted;
    const ctx = audioCtxRef.current;
    if (masterRef.current && ctx) {
      masterRef.current.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.05);
    }
  }, [muted]);

  /* Auto-scroll the live page shown in the walkthrough */
  useEffect(() => {
    if (scene !== "walkthrough") return;
    const frame = iframeRefs.current[walkIdx];
    let win: Window | null = null;
    try {
      win = frame?.contentWindow ?? null;
      win?.scrollTo(0, 0);
    } catch {
      win = null;
    }
    if (!win) return;
    const startDelay = 700;
    const dur = Math.max(1500, timing.walkPage - startDelay - 900);
    let startTs = 0;
    const kick = setTimeout(() => {
      let maxY = 0;
      try {
        const doc = win!.document.documentElement;
        const vh = win!.innerHeight;
        maxY = Math.max(0, Math.min(doc.scrollHeight - vh, vh * 3.4));
      } catch {
        return;
      }
      const step = (ts: number) => {
        if (!startTs) startTs = ts;
        const p = Math.min(1, (ts - startTs) / dur);
        try {
          win!.scrollTo(0, maxY * easeInOut(p));
        } catch {
          return;
        }
        if (p < 1) scrollFrameRef.current = requestAnimationFrame(step);
      };
      scrollFrameRef.current = requestAnimationFrame(step);
    }, startDelay);
    return () => {
      clearTimeout(kick);
      if (scrollFrameRef.current) cancelAnimationFrame(scrollFrameRef.current);
    };
  }, [scene, walkIdx, timing.walkPage]);

  /* "20" count-up */
  useEffect(() => {
    if (scene !== "trust") return;
    setTrustCount(0);
    let raf = 0;
    let start = 0;
    const delay = setTimeout(() => {
      const step = (ts: number) => {
        if (!start) start = ts;
        const p = Math.min(1, (ts - start) / 1700);
        setTrustCount(Math.round(20 * easeInOut(p)));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, 350);
    return () => {
      clearTimeout(delay);
      cancelAnimationFrame(raf);
    };
  }, [scene]);

  /* URL typing in the browser bar at the launch moment */
  useEffect(() => {
    if (scene !== "launch") return;
    setTypedUrl("");
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setTypedUrl(SITE_LABEL.slice(0, i));
      if (i >= SITE_LABEL.length) clearInterval(id);
    }, 55);
    return () => clearInterval(id);
  }, [scene]);

  const initAudio = useCallback(() => {
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      if (ctx.state === "suspended") void ctx.resume();
      const master = ctx.createGain();
      master.gain.value = mutedRef.current ? 0 : 0.9;
      master.connect(ctx.destination);
      audioCtxRef.current = ctx;
      masterRef.current = master;
      soundRef.current = createSoundKit(ctx, master);
    } catch {
      soundRef.current = null;
    }
  }, []);

  const sfx = useCallback((fn: (kit: ReturnType<typeof createSoundKit>) => void) => {
    const kit = soundRef.current;
    if (!kit) return;
    try {
      fn(kit);
    } catch {
      /* ignore */
    }
  }, []);

  /* ── The whole timeline ── */
  const startSequence = useCallback(
    (opts?: { fullscreen?: boolean }) => {
      if (startedRef.current) return;
      startedRef.current = true;
      initAudio();
      setFramesMounted((n) => Math.max(n, 1));

      if (opts?.fullscreen && !isMobile) {
        try {
          void document.documentElement.requestFullscreen?.();
        } catch {
          /* ignore */
        }
      }

      const T = timing;
      let t = 0;

      // 1 ─ 3 … 2 … 1
      setScene("countdown");
      [3, 2, 1].forEach((n, i) => {
        later(() => {
          setCountNum(n);
          sfx((k) => {
            k.boom(0, n === 1 ? 170 : 130, n === 1 ? 0.6 : 0.45, 0.7);
            k.tick(0, 1500 + i * 250);
          });
        }, i * T.countdownStep);
      });
      t += T.countdown;

      // 2 ─ Curtain raiser
      later(() => {
        setScene("curtain");
        const openAt = Math.max(0.9, T.curtain / 1000 - 3.9);
        sfx((k) => {
          k.swell(0, T.curtain / 1000 + 1, 0.05, 147);
          k.whoosh(openAt - 0.2, 3.2, 0.3);
        });
      }, t);
      t += T.curtain;

      // 3 ─ Website launch
      later(() => {
        setScene("launch");
        sfx((k) => {
          k.boom(0, 180, 0.7, 0.9);
          k.swell(0.1, 5, 0.06, 196);
          k.fireworksShow(T.launch / 1000);
        });
        if (canvasRef.current) {
          runFireworks(
            canvasRef.current,
            T.launch,
            isMobile,
            (id) => timeoutsRef.current.push(id),
            fwFrameRef,
          );
        }
      }, t);
      t += T.launch;

      // 4 ─ 20 Years of Trust
      later(() => {
        setScene("trust");
        sfx((k) => {
          k.whoosh(0, 1.4, 0.18);
          k.swell(0.3, Math.min(9, T.trust / 1000), 0.07, 220);
          k.boom(2.0, 120, 0.35, 0.8);
        });
      }, t);
      t += T.trust;

      // 5 ─ Website walkthrough
      WALK_PAGES.forEach((_, i) => {
        later(
          () => {
            if (i === 0) setScene("walkthrough");
            setWalkIdx(i);
            sfx((k) => {
              k.whoosh(0, 0.9, 0.12);
              k.tick(0.05, 2200, 0.06);
            });
          },
          t + i * T.walkPage,
        );
      });
      t += T.walkPage * WALK_PAGES.length;

      // 6 ─ Get in touch (holds)
      later(() => {
        setScene("contact");
        sfx((k) => {
          k.boom(0, 140, 0.4, 0.8);
          k.swell(0.1, 6, 0.07, 196);
        });
      }, t);
      // Free up the hidden live pages once they are no longer needed.
      later(() => setFramesMounted(0), t + 1500);
    },
    [initAudio, isMobile, later, sfx, timing],
  );

  /* Keyboard controls + optional autostart */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((k === "enter" || k === " ") && !startedRef.current) {
        e.preventDefault();
        startSequence({ fullscreen: true });
      } else if (k === "m") {
        setMuted((m) => !m);
      } else if (k === "f") {
        try {
          if (document.fullscreenElement) void document.exitFullscreen();
          else void document.documentElement.requestFullscreen?.();
        } catch {
          /* ignore */
        }
      } else if (k === "r") {
        window.location.reload();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [startSequence]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("autostart") !== "1") return;
    const id = setTimeout(() => startSequence(), 1500);
    return () => clearTimeout(id);
  }, [startSequence]);

  const videoSrc = isMobile ? slvHeroMobile : slvHeroDesktop;
  const activePage = WALK_PAGES[walkIdx];
  const frameUrl =
    scene === "walkthrough"
      ? `slvgroup.co.in${activePage.path === "/" ? "" : activePage.path}`
      : typedUrl || " ";
  const shownFrame = scene === "walkthrough" ? walkIdx : 0;
  const curtainOpenDelay = useMemo(() => Math.max(900, timing.curtain - 3900), [timing.curtain]);

  return (
    <div
      className="slv-launch fixed inset-0 z-[9999] overflow-hidden select-none bg-[#060606] text-[#f4efe6] font-sans"
      data-scene={scene}
      style={
        {
          "--walk-page-ms": `${timing.walkPage}ms`,
          "--curtain-open-delay": `${curtainOpenDelay}ms`,
          "--cd-step-ms": `${timing.countdownStep}ms`,
        } as React.CSSProperties
      }
    >
      {/* ── Background film ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <video
          key={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={slvPoster}
          className="slv-bg-video absolute inset-0 h-full w-full object-cover"
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/50 to-black/90" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(201,168,76,0.14)_0%,rgba(6,6,6,0.9)_75%)]" />
        <div className="slv-veil absolute inset-0 bg-black" />
        <div className="slv-arch-grid absolute inset-0" />
      </div>

      {/* ── Fireworks ── */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-[35] h-full w-full pointer-events-none"
      />

      {/* ── Start screen ── */}
      <div className="slv-idle absolute inset-0 z-40 flex flex-col">
        <header className="flex items-center justify-between px-6 py-6 md:px-12 md:py-8">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-[#c9a84c] animate-pulse" />
            <span className="text-xs uppercase tracking-[0.25em] text-[#e8d5a3] font-medium">
              SLV Group Official Launch
            </span>
          </div>
          <button
            onClick={() => setMuted((m) => !m)}
            className="p-2.5 rounded-full border border-white/10 bg-black/40 hover:bg-black/60 text-[#c9a84c] transition-all cursor-pointer"
            title={muted ? "Unmute audio (M)" : "Mute audio (M)"}
            aria-label={muted ? "Unmute audio" : "Mute audio"}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="relative mb-8">
            <div className="slv-logo-halo absolute inset-0 rounded-full blur-2xl" />
            <div className="relative p-4 rounded-2xl bg-gradient-to-b from-white/10 to-transparent border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.85)] backdrop-blur-md">
              <img
                src="/slv-icon.png"
                alt="SLV Group"
                className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 object-contain drop-shadow-[0_8px_30px_rgba(201,168,76,0.5)]"
                loading="eager"
              />
            </div>
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-[#fffdfa] leading-tight drop-shadow-[0_4px_30px_rgba(0,0,0,0.95)] whitespace-nowrap">
            New Website{" "}
            <span className="bg-gradient-to-r from-[#ffe49e] via-[#c9a84c] to-[#fff3d1] bg-clip-text text-transparent">
              Launch
            </span>
          </h1>
          <div className="mt-5 mb-10 inline-flex items-center gap-3 px-6 py-2.5 rounded-full border border-[#c9a84c]/40 bg-black/60 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#c9a84c] animate-pulse" />
            <p className="font-serif text-sm sm:text-base md:text-lg tracking-[0.32em] text-[#f4e2b8] font-medium uppercase whitespace-nowrap">
              {LAUNCH_DATE_LABEL}
            </p>
            <span className="h-1.5 w-1.5 rounded-full bg-[#c9a84c] animate-pulse" />
          </div>
          <button
            onClick={() => startSequence({ fullscreen: true })}
            className="slv-cta-btn group relative inline-flex items-center justify-center gap-4 px-12 py-5 sm:px-16 sm:py-6 rounded-full text-sm sm:text-base md:text-lg uppercase tracking-[0.26em] font-bold text-[#0a0a0a] bg-gradient-to-r from-[#d4b55a] via-[#f8eed1] to-[#c49f42] hover:shadow-[0_0_65px_rgba(201,168,76,0.8)] transition-all duration-300 hover:scale-[1.04] active:scale-[0.96] cursor-pointer whitespace-nowrap overflow-hidden"
          >
            <Rocket className="w-5 h-5 sm:w-6 sm:h-6 text-[#1a1405] shrink-0" />
            <span>Launch Website</span>
            <span className="slv-btn-shimmer" />
          </button>
        </main>

        <footer className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-6 md:px-12 md:py-8 text-xs text-[#a39c90]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#c9a84c]" />
            <span>© {new Date().getFullYear()} SLV Group. All Rights Reserved.</span>
          </div>
          <a
            href={SITE_URL}
            className="text-[#e8d5a3] hover:text-white hover:underline underline-offset-4 transition-colors font-medium tracking-wide flex items-center gap-1.5"
          >
            <span>Go directly to slvgroup.co.in</span>
            <ArrowRight className="w-3 h-3 text-[#c9a84c]" />
          </a>
        </footer>
      </div>

      {/* ── 1. COUNTDOWN 3 … 2 … 1 ── */}
      {scene === "countdown" && (
        <div className="absolute inset-0 z-40 flex items-center justify-center" aria-live="polite">
          <div className="slv-cd-aura absolute h-[70vmin] w-[70vmin] rounded-full" />
          <div
            key={`wave-${countNum}`}
            className="slv-cd-wave absolute h-[46vmin] w-[46vmin] rounded-full border-2 border-[#f3dc9c]"
          />
          <svg
            key={`ring-${countNum}`}
            className="slv-cd-ring absolute h-[58vmin] w-[58vmin]"
            viewBox="0 0 200 200"
          >
            <circle
              cx="100"
              cy="100"
              r="94"
              fill="none"
              stroke="rgba(201,168,76,0.18)"
              strokeWidth="1.2"
            />
            <circle
              className="slv-cd-ring-arc"
              cx="100"
              cy="100"
              r="94"
              fill="none"
              stroke="url(#slvGoldStroke)"
              strokeWidth="2.4"
              strokeLinecap="round"
              pathLength={1}
              transform="rotate(-90 100 100)"
            />
            <defs>
              <linearGradient id="slvGoldStroke" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fff3d1" />
                <stop offset="55%" stopColor="#c9a84c" />
                <stop offset="100%" stopColor="#ffe49e" />
              </linearGradient>
            </defs>
          </svg>
          <span
            key={`num-${countNum}`}
            className="slv-cd-num relative font-serif font-bold leading-none bg-gradient-to-b from-white via-[#f7e7be] to-[#c9a84c] bg-clip-text text-transparent"
          >
            {countNum}
          </span>
          <p className="absolute bottom-[12vh] text-[11px] sm:text-sm uppercase tracking-[0.5em] text-[#e8d5a3]/80">
            SLV Group · New Website
          </p>
        </div>
      )}

      {/* ── 2. CURTAIN RAISER ── */}
      {(scene === "curtain" || scene === "launch") && (
        <div className="slv-curtain-stage absolute inset-0 z-[45] pointer-events-none">
          <div className="slv-stage-light absolute inset-0" />
          <div className="slv-seam absolute top-0 bottom-0 left-1/2 w-[3px] -translate-x-1/2" />
          <div className="slv-curtain slv-curtain-left absolute top-0 bottom-0 left-0 w-[50.5vw]">
            <div className="slv-fringe" />
          </div>
          <div className="slv-curtain slv-curtain-right absolute top-0 bottom-0 right-0 w-[50.5vw]">
            <div className="slv-fringe" />
          </div>
          <div className="slv-valance absolute left-0 right-0 top-0" />
          <div className="slv-presents absolute inset-0 flex flex-col items-center justify-center text-center">
            <img
              src={slvLogoLight}
              alt="SLV Group"
              className="h-[9vmin] w-auto object-contain drop-shadow-[0_6px_30px_rgba(0,0,0,0.9)]"
            />
            <p className="mt-5 font-serif text-[2.4vmin] uppercase tracking-[0.6em] text-[#f3e3b5]">
              presents
            </p>
          </div>
          <div className="slv-flash absolute inset-0" />
        </div>
      )}

      {/* ── 3. WEBSITE LAUNCH (headline; the browser frame is shared below) ── */}
      {scene === "launch" && (
        <div className="slv-launch-copy absolute inset-x-0 top-[6vh] z-40 flex flex-col items-center text-center px-6">
          <span className="slv-live-pill inline-flex items-center gap-2 rounded-full border border-[#c9a84c]/50 bg-black/60 px-5 py-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.4em] text-[#f6e6bd] backdrop-blur-md">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff3b30] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#ff3b30]" />
            </span>
            Now Live
          </span>
          <h2 className="slv-launch-title mt-[2.2vh] font-serif font-bold uppercase leading-[1.05] tracking-[0.08em] text-white text-[5.2vmin] drop-shadow-[0_6px_40px_rgba(0,0,0,0.95)]">
            Our New Website{" "}
            <span className="bg-gradient-to-r from-[#ffe49e] via-[#c9a84c] to-[#fff3d1] bg-clip-text text-transparent">
              Is Live
            </span>
          </h2>
          <p className="slv-launch-sub mt-[1.4vh] text-[1.9vmin] uppercase tracking-[0.45em] text-[#e8d5a3]/85">
            {SITE_LABEL}
          </p>
        </div>
      )}

      {/* ── 4. 20 YEARS OF TRUST ── */}
      {scene === "trust" && (
        <div
          className="absolute inset-0 z-40 flex flex-col items-center justify-center text-center px-6"
          aria-live="polite"
        >
          <div className="slv-sunburst absolute h-[120vmin] w-[120vmin]" />
          <div className="absolute h-[70vmin] w-[70vmin] rounded-full blur-3xl opacity-70 bg-[radial-gradient(circle,rgba(201,168,76,0.5)_0%,rgba(247,231,190,0.15)_45%,transparent_75%)]" />
          <p className="slv-trust-eyebrow relative text-[1.8vmin] uppercase tracking-[0.6em] text-[#e8d5a3]">
            Since 2007
          </p>
          <div className="slv-trust-num relative mt-[1vh] font-serif font-black leading-none text-[30vmin] bg-gradient-to-b from-white via-[#fce8bb] to-[#c9a84c] bg-clip-text text-transparent drop-shadow-[0_12px_60px_rgba(201,168,76,0.6)] tabular-nums">
            {trustCount}
          </div>
          <div className="relative my-[1.6vh] flex w-[44vmin] items-center gap-3">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#c9a84c] to-[#e8d5a3]" />
            <div className="h-1.5 w-1.5 rotate-45 bg-[#f3e7c4] shadow-[0_0_12px_#fff]" />
            <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#c9a84c] to-[#e8d5a3]" />
          </div>
          <h2 className="slv-trust-title relative font-serif text-[6vmin] font-light uppercase tracking-[0.3em] text-white">
            Years of{" "}
            <span className="italic font-normal bg-gradient-to-r from-[#ffe49e] via-[#c9a84c] to-[#fff3d1] bg-clip-text text-transparent">
              Trust
            </span>
          </h2>
          <div className="relative mt-[5vh] grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 w-full max-w-[1100px]">
            {[
              { icon: Users, big: "5000+", small: "Happy Families" },
              { icon: Building2, big: "35+", small: "Projects Delivered" },
              { icon: Award, big: "ISO 9001:2015", small: "Certified Quality" },
              { icon: BadgeCheck, big: "RERA · CREDAI", small: "Registered & Member" },
            ].map(({ icon: Icon, big, small }, i) => (
              <div
                key={small}
                className="slv-stat rounded-2xl border border-[#c9a84c]/30 bg-black/55 px-4 py-4 md:py-5 backdrop-blur-md shadow-[0_10px_40px_rgba(0,0,0,0.6)]"
                style={{ animationDelay: `${1600 + i * 220}ms` }}
              >
                <Icon className="mx-auto h-5 w-5 md:h-6 md:w-6 text-[#c9a84c]" />
                <div className="mt-2 font-serif text-lg md:text-2xl font-semibold text-[#fff6dc]">
                  {big}
                </div>
                <div className="mt-1 text-[10px] md:text-xs uppercase tracking-[0.25em] text-[#cfc3a6]">
                  {small}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 5. WALKTHROUGH side panel ── */}
      {scene === "walkthrough" && (
        <div className="slv-walk-panel absolute z-40">
          <p className="text-[1.5vmin] uppercase tracking-[0.5em] text-[#c9a84c]">
            Website Walkthrough
          </p>
          <h2 className="mt-[1.4vh] font-serif text-[4.6vmin] font-semibold leading-[1.1] text-white">
            Explore the new{" "}
            <span className="bg-gradient-to-r from-[#ffe49e] via-[#c9a84c] to-[#fff3d1] bg-clip-text text-transparent">
              slvgroup.co.in
            </span>
          </h2>
          <ol className="mt-[3.5vh] space-y-[1.2vh]">
            {WALK_PAGES.map((p, i) => {
              const state = i < walkIdx ? "done" : i === walkIdx ? "active" : "next";
              return (
                <li key={p.path} className="slv-walk-item" data-state={state}>
                  <div className="flex items-center gap-[1.4vmin]">
                    <span className="slv-walk-num flex h-[4.2vmin] w-[4.2vmin] shrink-0 items-center justify-center rounded-full border text-[1.6vmin] font-semibold">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="slv-walk-name font-serif text-[2.6vmin]">{p.name}</span>
                  </div>
                  {state === "active" && (
                    <div className="pl-[5.6vmin]">
                      <p className="slv-walk-caption mt-[0.6vh] text-[1.7vmin] leading-snug text-[#d9cfb6]">
                        {p.caption}
                      </p>
                      <div className="mt-[1vh] h-[3px] w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          key={`bar-${i}`}
                          className="slv-walk-bar h-full rounded-full bg-gradient-to-r from-[#c9a84c] to-[#fff3d1]"
                        />
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* ── Shared browser frame: launch reveal + walkthrough ── */}
      <div
        className="slv-browser absolute z-[38]"
        aria-hidden={scene !== "launch" && scene !== "walkthrough"}
      >
        <div className="slv-browser-glow absolute -inset-[3vmin] rounded-[3vmin]" />
        <div className="relative h-full w-full overflow-hidden rounded-[1.4vmin] border border-[#c9a84c]/45 bg-[#0d0d0d] shadow-[0_30px_120px_rgba(0,0,0,0.9)]">
          <div className="flex h-[var(--chrome-h)] items-center gap-[1.2vmin] border-b border-white/10 bg-[#161616] px-[1.6vmin]">
            <span className="h-[1.2vmin] w-[1.2vmin] rounded-full bg-[#ff5f57]" />
            <span className="h-[1.2vmin] w-[1.2vmin] rounded-full bg-[#febc2e]" />
            <span className="h-[1.2vmin] w-[1.2vmin] rounded-full bg-[#28c840]" />
            <div className="mx-auto flex h-[2.9vmin] w-[55%] items-center justify-center gap-[0.8vmin] rounded-full bg-black/60 px-[1.6vmin] text-[1.45vmin] text-[#e8e2d4]">
              <Lock className="h-[1.4vmin] w-[1.4vmin] text-[#28c840]" />
              <span className="truncate">{frameUrl}</span>
            </div>
            <span className="w-[5vmin]" />
          </div>
          <div
            ref={frameViewportRef}
            className="relative h-[calc(100%-var(--chrome-h))] w-full overflow-hidden bg-[#0a0a0a]"
          >
            <div className="slv-frame-placeholder absolute inset-0 flex items-center justify-center">
              <img
                src="/slv-icon.png"
                alt=""
                className="h-[8vmin] w-[8vmin] object-contain opacity-70"
              />
            </div>
            {WALK_PAGES.map((p, i) =>
              i < framesMounted ? (
                <iframe
                  key={p.path}
                  ref={(el) => {
                    iframeRefs.current[i] = el;
                  }}
                  src={`${p.path}${p.path.includes("?") ? "&" : "?"}embed=1`}
                  title={`SLV Group website — ${p.name}`}
                  loading="eager"
                  tabIndex={-1}
                  className="slv-frame absolute left-0 top-0 origin-top-left border-0 pointer-events-none"
                  data-active={i === shownFrame}
                  style={{
                    width: FRAME_VIEWPORT_W,
                    height: `${100 / frameScale}%`,
                    transform: `scale(${frameScale})`,
                  }}
                />
              ) : null,
            )}
          </div>
        </div>
      </div>

      {/* ── 6. GET IN TOUCH ── */}
      {scene === "contact" && (
        <div className="slv-contact absolute inset-0 z-40 flex items-center justify-center px-6 md:px-[6vw]">
          <div className="grid w-full max-w-[1400px] items-center gap-[6vmin] md:grid-cols-[1.35fr_1fr]">
            <div className="text-center md:text-left">
              <img
                src={slvLogoLight}
                alt="SLV Group"
                className="slv-c1 mx-auto md:mx-0 h-[8vmin] w-auto object-contain"
              />
              <p className="slv-c2 mt-[4vh] text-[1.7vmin] uppercase tracking-[0.55em] text-[#c9a84c]">
                Get in Touch
              </p>
              <h2 className="slv-c3 mt-[1.4vh] font-serif font-bold leading-none text-[7.4vmin] bg-gradient-to-r from-[#fff3d1] via-[#e5c56f] to-[#c9a84c] bg-clip-text text-transparent">
                {SITE_LABEL}
              </h2>
              <ul className="mt-[4vh] space-y-[1.8vh] text-[2.2vmin] text-[#efe7d3]">
                <li className="slv-c4 flex items-center justify-center md:justify-start gap-[1.6vmin]">
                  <Phone className="h-[2.6vmin] w-[2.6vmin] shrink-0 text-[#c9a84c]" />
                  <span>{CONTACT.phones.join("   |   ")}</span>
                </li>
                <li className="slv-c5 flex items-center justify-center md:justify-start gap-[1.6vmin]">
                  <Mail className="h-[2.6vmin] w-[2.6vmin] shrink-0 text-[#c9a84c]" />
                  <span>{CONTACT.email}</span>
                </li>
                <li className="slv-c6 flex items-center justify-center md:justify-start gap-[1.6vmin]">
                  <Instagram className="h-[2.6vmin] w-[2.6vmin] shrink-0 text-[#c9a84c]" />
                  <span>{CONTACT.instagram}</span>
                </li>
                <li className="slv-c7 flex items-start justify-center md:justify-start gap-[1.6vmin] text-[1.9vmin] text-[#cfc3a6]">
                  <MapPin className="mt-[0.3vmin] h-[2.6vmin] w-[2.6vmin] shrink-0 text-[#c9a84c]" />
                  <span>{CONTACT.address}</span>
                </li>
              </ul>
              <a
                href={SITE_URL}
                className="slv-c8 mt-[5vh] inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#d4b55a] via-[#f8eed1] to-[#c49f42] px-8 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-[#0a0a0a] hover:shadow-[0_0_50px_rgba(201,168,76,0.7)] transition-shadow"
              >
                Visit the Website <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <div className="slv-c-qr mx-auto flex flex-col items-center">
              <div className="rounded-[2.4vmin] border-2 border-[#c9a84c] bg-[#fffdf7] p-[2.6vmin] shadow-[0_0_80px_rgba(201,168,76,0.35)]">
                <img
                  src="/launch/qr-slvgroup.svg"
                  alt="QR code to www.slvgroup.co.in"
                  className="h-[30vmin] w-[30vmin]"
                />
              </div>
              <p className="mt-[2.2vh] text-[1.7vmin] uppercase tracking-[0.45em] text-[#e8d5a3]">
                Scan to explore
              </p>
              <p className="mt-[1vh] font-serif italic text-[2.6vmin] text-white/90">
                Your Future Awaits
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Gold frame lines while the show runs ── */}
      <div className="slv-lines absolute inset-0 z-[46] pointer-events-none">
        <div className="slv-line slv-line-top" />
        <div className="slv-line slv-line-bottom" />
        <div className="slv-line slv-line-left" />
        <div className="slv-line slv-line-right" />
      </div>

      <style>{`
        .slv-launch { --chrome-h: 4.4vmin; }
        .slv-arch-grid {
          opacity: .3;
          background-image:
            linear-gradient(to right, rgba(201,168,76,.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(201,168,76,.08) 1px, transparent 1px);
          background-size: 56px 56px;
          mask-image: radial-gradient(ellipse at center, rgba(0,0,0,.85) 30%, transparent 80%);
          transform: perspective(500px) rotateX(25deg) scale(1.15);
          transform-origin: center bottom;
        }
        .slv-bg-video { transition: transform 3s ease-out, filter 3s ease-out; }
        .slv-launch:not([data-scene="idle"]) .slv-bg-video { transform: scale(1.08); }
        .slv-veil { opacity: 0; transition: opacity 1.2s ease; }
        [data-scene="countdown"] .slv-veil { opacity: .82; }
        [data-scene="curtain"] .slv-veil { opacity: .9; }
        [data-scene="launch"] .slv-veil { opacity: .55; }
        [data-scene="trust"] .slv-veil { opacity: .6; }
        [data-scene="walkthrough"] .slv-veil { opacity: .72; }
        [data-scene="contact"] .slv-veil { opacity: .66; }

        /* Start screen */
        .slv-idle { transition: opacity .5s ease, transform .5s ease; }
        .slv-launch:not([data-scene="idle"]) .slv-idle { opacity: 0; transform: translateY(-24px); pointer-events: none; }
        .slv-logo-halo {
          background: radial-gradient(circle, rgba(201,168,76,.35) 0%, transparent 70%);
          animation: slv-breathe 4s ease-in-out infinite alternate;
        }
        .slv-btn-shimmer {
          position: absolute; inset: 0; border-radius: 9999px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.6), transparent);
          background-size: 200% 100%;
          animation: slv-shimmer 2.8s infinite;
        }
        @keyframes slv-breathe { 0% { opacity: .6; transform: scale(.95); } 100% { opacity: 1; transform: scale(1.15); } }
        @keyframes slv-shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

        /* 1. Countdown */
        .slv-cd-aura { background: radial-gradient(circle, rgba(201,168,76,.32) 0%, rgba(201,168,76,.06) 45%, transparent 70%); animation: slv-breathe 1.1s ease-in-out infinite alternate; }
        .slv-cd-num {
          font-size: 42vmin;
          filter: drop-shadow(0 0 50px rgba(201,168,76,.65));
          animation: slv-cd-num var(--cd-step-ms) cubic-bezier(.16,1,.3,1) forwards;
        }
        @keyframes slv-cd-num {
          0% { transform: scale(2.1); opacity: 0; filter: blur(18px) drop-shadow(0 0 50px rgba(201,168,76,.65)); }
          18% { transform: scale(1); opacity: 1; filter: blur(0) drop-shadow(0 0 50px rgba(201,168,76,.65)); }
          78% { transform: scale(.94); opacity: 1; }
          100% { transform: scale(.55); opacity: 0; filter: blur(8px); }
        }
        .slv-cd-ring-arc { stroke-dasharray: 1; stroke-dashoffset: 1; animation: slv-ring var(--cd-step-ms) linear forwards; filter: drop-shadow(0 0 6px rgba(255,228,158,.9)); }
        @keyframes slv-ring { to { stroke-dashoffset: 0; } }
        .slv-cd-wave { animation: slv-wave 1s cubic-bezier(.16,1,.3,1) forwards; box-shadow: 0 0 40px rgba(243,220,156,.6); }
        @keyframes slv-wave { 0% { transform: scale(.55); opacity: .9; } 100% { transform: scale(2.4); opacity: 0; } }

        /* 2. Curtain raiser */
        .slv-stage-light {
          background:
            radial-gradient(ellipse 45% 70% at 50% 40%, rgba(255,236,190,.55) 0%, rgba(201,168,76,.18) 40%, transparent 70%),
            #050505;
        }
        .slv-seam {
          background: linear-gradient(to bottom, transparent, #fff1c9 30%, #fff 50%, #fff1c9 70%, transparent);
          box-shadow: 0 0 40px 12px rgba(255,226,150,.55);
          animation: slv-seam 1.4s ease-in-out infinite alternate;
        }
        @keyframes slv-seam { from { opacity: .45; } to { opacity: 1; } }
        .slv-curtain {
          background:
            linear-gradient(to bottom, rgba(0,0,0,.45) 0%, transparent 18%, transparent 78%, rgba(0,0,0,.65) 100%),
            repeating-linear-gradient(90deg,
              #040b2b 0px, #0b2170 22px, #1b3ba6 40px, #2d52c4 47px, #1b3ba6 54px, #0b2170 72px, #040b2b 96px);
          box-shadow: inset 0 0 120px rgba(0,0,0,.6);
          will-change: transform;
        }
        .slv-curtain-left { transform-origin: left center; box-shadow: inset -30px 0 60px rgba(0,0,0,.7), inset 0 0 120px rgba(0,0,0,.6); }
        .slv-curtain-right { transform-origin: right center; box-shadow: inset 30px 0 60px rgba(0,0,0,.7), inset 0 0 120px rgba(0,0,0,.6); }
        .slv-fringe {
          position: absolute; left: 0; right: 0; bottom: 0; height: 3.2vh;
          background:
            linear-gradient(to bottom, #f3d27a, #b8892a 40%, transparent 41%),
            repeating-linear-gradient(90deg, #e9c66a 0 3px, #9c7320 3px 5px, transparent 5px 9px);
          background-size: 100% 100%, 100% 100%;
          mask-image: linear-gradient(to bottom, #000 70%, transparent);
        }
        .slv-valance {
          height: 13vh;
          background:
            linear-gradient(to bottom, #040c2a, #0d2270 70%, #13308f);
          box-shadow: 0 10px 40px rgba(0,0,0,.7);
          border-bottom: 4px solid #d6b25c;
          mask-image: radial-gradient(ellipse 5vw 3.2vh at 50% 100%, transparent 98%, #000 100%);
          mask-size: 10vw 100%;
          mask-repeat: repeat-x;
        }
        .slv-valance::after {
          content: ""; position: absolute; left: 0; right: 0; bottom: 1.4vh; height: 2px;
          background: linear-gradient(90deg, transparent, #e9c66a, transparent);
        }
        [data-scene="curtain"] .slv-curtain-left { animation: slv-open-left 3.1s cubic-bezier(.65,0,.25,1) var(--curtain-open-delay) forwards; }
        [data-scene="curtain"] .slv-curtain-right { animation: slv-open-right 3.1s cubic-bezier(.65,0,.25,1) var(--curtain-open-delay) forwards; }
        @keyframes slv-open-left {
          0% { transform: translateX(0) scaleX(1) skewY(0); }
          45% { transform: translateX(-4%) scaleX(.55) skewY(-1deg); }
          100% { transform: translateX(-6%) scaleX(.24) skewY(0); }
        }
        @keyframes slv-open-right {
          0% { transform: translateX(0) scaleX(1) skewY(0); }
          45% { transform: translateX(4%) scaleX(.55) skewY(1deg); }
          100% { transform: translateX(6%) scaleX(.24) skewY(0); }
        }
        [data-scene="curtain"] .slv-seam { animation: slv-seam 1.4s ease-in-out infinite alternate, slv-fade-out .6s ease var(--curtain-open-delay) forwards; }
        .slv-presents { animation: slv-fade-up 1.2s cubic-bezier(.16,1,.3,1) .3s both; }
        [data-scene="curtain"] .slv-presents { animation: slv-fade-up 1.2s cubic-bezier(.16,1,.3,1) .3s both, slv-fade-out .8s ease var(--curtain-open-delay) forwards; }
        .slv-flash { background: radial-gradient(circle at 50% 45%, #fff8e1 0%, rgba(255,230,160,.6) 35%, transparent 70%); opacity: 0; }
        [data-scene="curtain"] .slv-flash { animation: slv-flash .9s ease-in calc(var(--curtain-open-delay) + 2.6s) forwards; }
        @keyframes slv-flash { from { opacity: 0; } to { opacity: .9; } }
        /* Launch: curtains & valance clear away */
        [data-scene="launch"] .slv-curtain-stage { animation: slv-fade-out 1.1s ease .2s forwards; }
        [data-scene="launch"] .slv-curtain-left { transform: translateX(-100%) scaleX(.24); transition: transform 1s ease-in; }
        [data-scene="launch"] .slv-curtain-right { transform: translateX(100%) scaleX(.24); transition: transform 1s ease-in; }
        [data-scene="launch"] .slv-presents, [data-scene="launch"] .slv-seam { opacity: 0; }
        [data-scene="launch"] .slv-stage-light { background: transparent; }
        [data-scene="launch"] .slv-flash { opacity: .9; animation: slv-fade-out 1.2s ease forwards; }
        [data-scene="launch"] .slv-valance { transform: translateY(-110%); transition: transform 1s ease-in; }

        /* 3. Launch copy */
        .slv-live-pill { animation: slv-fade-up .8s cubic-bezier(.16,1,.3,1) .6s both; }
        .slv-launch-title { animation: slv-title-in 1.3s cubic-bezier(.16,1,.3,1) .8s both; }
        .slv-launch-sub { animation: slv-fade-up 1s cubic-bezier(.16,1,.3,1) 1.3s both; }
        @keyframes slv-title-in { 0% { opacity: 0; transform: scale(1.25); filter: blur(14px); letter-spacing: .4em; } 100% { opacity: 1; transform: scale(1); filter: blur(0); } }

        /* Shared browser frame — geometry per scene */
        .slv-browser {
          --bw: 56vw;
          width: var(--bw);
          height: calc(var(--bw) * 0.5625 + var(--chrome-h));
          left: 40vw;
          top: calc(50vh - (var(--bw) * 0.5625 + var(--chrome-h)) / 2);
          opacity: 0;
          transform: translate(-18vw, 10vh) scale(.82);
          transition: transform 1.3s cubic-bezier(.16,1,.3,1), opacity 1s ease;
          pointer-events: none;
        }
        [data-scene="launch"] .slv-browser {
          opacity: 1;
          transform: translate(-18vw, calc(26vh - (50vh - (var(--bw) * 0.5625 + var(--chrome-h)) / 2))) scale(.9);
          transition-delay: 1.1s;
          transition-duration: 1.6s;
        }
        [data-scene="walkthrough"] .slv-browser { opacity: 1; transform: none; }
        [data-scene="trust"] .slv-browser, [data-scene="contact"] .slv-browser { opacity: 0; transform: translate(0, 6vh) scale(.92); }
        .slv-browser-glow { background: radial-gradient(ellipse at center, rgba(201,168,76,.35), transparent 70%); filter: blur(30px); }
        .slv-frame { opacity: 0; visibility: hidden; transition: opacity .7s ease; background: transparent; }
        .slv-frame-placeholder { background: radial-gradient(ellipse at center, #1a1712 0%, #0a0a0a 70%); }
        .slv-frame-placeholder img { animation: slv-breathe 1.6s ease-in-out infinite alternate; }
        .slv-frame[data-active="true"] { opacity: 1; visibility: visible; }

        /* 4. Trust */
        .slv-sunburst {
          background: repeating-conic-gradient(from 0deg, rgba(201,168,76,.09) 0deg 10deg, transparent 10deg 20deg);
          border-radius: 50%;
          mask-image: radial-gradient(circle, #000 12%, transparent 68%);
          animation: slv-spin 40s linear infinite, slv-fade-in 1.5s ease both;
        }
        .slv-trust-eyebrow { animation: slv-fade-up .9s cubic-bezier(.16,1,.3,1) .1s both; }
        .slv-trust-num { animation: slv-pop 1.2s cubic-bezier(.16,1,.3,1) both; }
        .slv-trust-title { animation: slv-fade-up 1s cubic-bezier(.16,1,.3,1) 1.1s both; }
        .slv-stat { animation: slv-fade-up .9s cubic-bezier(.16,1,.3,1) both; }
        @keyframes slv-pop { 0% { opacity: 0; transform: scale(.7); filter: blur(10px); } 100% { opacity: 1; transform: scale(1); filter: blur(0); } }

        /* 5. Walkthrough panel */
        .slv-walk-panel { left: 5vw; width: 31vw; top: 50%; transform: translateY(-50%); animation: slv-slide-in 1s cubic-bezier(.16,1,.3,1) both; }
        @keyframes slv-slide-in { from { opacity: 0; transform: translate(-40px, -50%); } to { opacity: 1; transform: translate(0, -50%); } }
        .slv-walk-item { transition: opacity .5s ease; }
        .slv-walk-item[data-state="next"] { opacity: .38; }
        .slv-walk-item[data-state="done"] { opacity: .6; }
        .slv-walk-num { border-color: rgba(201,168,76,.45); color: #e8d5a3; transition: all .4s ease; }
        .slv-walk-item[data-state="active"] .slv-walk-num { background: linear-gradient(135deg,#f8eed1,#c9a84c); color: #0a0a0a; border-color: transparent; box-shadow: 0 0 24px rgba(201,168,76,.6); }
        .slv-walk-item[data-state="active"] .slv-walk-name { color: #fff; }
        .slv-walk-name { color: #e9e1cf; }
        .slv-walk-caption { animation: slv-fade-up .6s ease both; }
        .slv-walk-bar { width: 0; animation: slv-bar var(--walk-page-ms) linear forwards; }
        @keyframes slv-bar { to { width: 100%; } }

        /* 6. Contact */
        .slv-c1, .slv-c2, .slv-c3, .slv-c4, .slv-c5, .slv-c6, .slv-c7, .slv-c8 { animation: slv-fade-up .9s cubic-bezier(.16,1,.3,1) both; }
        .slv-c2 { animation-delay: .2s; } .slv-c3 { animation-delay: .35s; } .slv-c4 { animation-delay: .6s; }
        .slv-c5 { animation-delay: .75s; } .slv-c6 { animation-delay: .9s; } .slv-c7 { animation-delay: 1.05s; } .slv-c8 { animation-delay: 2.5s; }
        .slv-c-qr { animation: slv-pop 1.1s cubic-bezier(.16,1,.3,1) .8s both; }

        /* Gold frame lines */
        .slv-line { position: absolute; background: #c9a84c; opacity: 0; box-shadow: 0 0 15px rgba(201,168,76,.8); transition: transform 1.2s cubic-bezier(.16,1,.3,1), opacity .6s ease; }
        .slv-line-top { top: 0; left: 0; right: 0; height: 2px; transform: scaleX(0); transform-origin: left; }
        .slv-line-bottom { bottom: 0; left: 0; right: 0; height: 2px; transform: scaleX(0); transform-origin: right; }
        .slv-line-left { top: 0; bottom: 0; left: 0; width: 2px; transform: scaleY(0); transform-origin: top; }
        .slv-line-right { top: 0; bottom: 0; right: 0; width: 2px; transform: scaleY(0); transform-origin: bottom; }
        .slv-launch:not([data-scene="idle"]):not([data-scene="curtain"]) .slv-line { opacity: 1; }
        .slv-launch:not([data-scene="idle"]):not([data-scene="curtain"]) .slv-line-top,
        .slv-launch:not([data-scene="idle"]):not([data-scene="curtain"]) .slv-line-bottom { transform: scaleX(1); }
        .slv-launch:not([data-scene="idle"]):not([data-scene="curtain"]) .slv-line-left,
        .slv-launch:not([data-scene="idle"]):not([data-scene="curtain"]) .slv-line-right { transform: scaleY(1); }

        @keyframes slv-fade-up { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slv-fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slv-fade-out { from { opacity: 1; } to { opacity: 0; } }
        @keyframes slv-spin { to { transform: rotate(360deg); } }

        /* Phones / portrait screens */
        @media (max-width: 768px) {
          .slv-browser {
            --bw: 92vw;
            left: 4vw;
            top: 40vh;
          }
          [data-scene="launch"] .slv-browser { transform: translateY(-6vh) scale(1); }
          [data-scene="walkthrough"] .slv-browser { transform: none; }
          .slv-walk-panel { left: 6vw; width: 88vw; top: 8vh; transform: none; animation: slv-fade-in .8s ease both; }
          .slv-walk-item[data-state="next"], .slv-walk-item[data-state="done"] { display: none; }
          .slv-curtain { width: 51vw; }
        }

        @media (prefers-reduced-motion: reduce) {
          .slv-sunburst, .slv-logo-halo, .slv-cd-aura, .slv-seam { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
