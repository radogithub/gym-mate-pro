"use client";

/**
 * Delight layer: satisfying micro-animations and celebration popups.
 * Hand-written, zero dependencies — CSS transforms/opacity + a small
 * canvas confetti. Everything respects prefers-reduced-motion (the
 * global CSS rule collapses animation durations, and confetti/haptics
 * check the media query in JS).
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, Droplets, Flame, Info, Trophy, Utensils, X } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Short, gentle haptic tick where the device supports it. */
export function haptic(pattern: number | number[] = 12) {
  try {
    if (!prefersReducedMotion() && typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(pattern);
    }
  } catch {
    /* haptics are a nicety, never an error */
  }
}

/**
 * Returns true the first time `key` is seen today, then false for the
 * rest of the day — so milestone popups celebrate once, not every tap.
 */
export function oncePerDay(key: string): boolean {
  try {
    const today = new Date().toISOString().split("T")[0];
    const storageKey = `gym-mate-pro:celebrated:${key}`;
    if (window.localStorage.getItem(storageKey) === today) return false;
    window.localStorage.setItem(storageKey, today);
    return true;
  } catch {
    return true;
  }
}

/** Animates a number from its previous value to the new one. */
export function useCountUp(value: number, durationMs = 700): number {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const from = prevRef.current;
    const to = value;
    prevRef.current = value;
    if (from === to || prefersReducedMotion()) {
      setDisplay(to);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      // easeOutCubic — fast start, soft landing.
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (to - from) * eased);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, durationMs]);

  return display;
}

export function CountUp({
  value,
  format = (n: number) => Math.round(n).toLocaleString("en-IN"),
  className,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const display = useCountUp(value);
  return <span className={`tabular-nums ${className ?? ""}`}>{format(display)}</span>;
}

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

export type ToastIcon = "check" | "flame" | "protein" | "water" | "trophy" | "info";

export interface ToastInput {
  title: string;
  description?: string;
  icon?: ToastIcon;
}

interface ToastItem extends ToastInput {
  id: number;
  leaving?: boolean;
}

const TOAST_ICONS: Record<ToastIcon, React.ComponentType<{ className?: string }>> = {
  check: CheckCircle2,
  flame: Flame,
  protein: Utensils,
  water: Droplets,
  trophy: Trophy,
  info: Info,
};

const ToastContext = createContext<(toast: ToastInput) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 220);
  }, []);

  const push = useCallback(
    (toast: ToastInput) => {
      const id = ++idRef.current;
      // Queue-safe: never stack more than three.
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      haptic(10);
      window.setTimeout(() => dismiss(id), 3800);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-8"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const Icon = TOAST_ICONS[toast.icon ?? "check"];
          return (
            <div
              key={toast.id}
              role="status"
              className={`gmp-toast pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-lime-400/40 bg-[var(--bg-card)] p-3.5 shadow-xl ${
                toast.leaving ? "gmp-toast-leaving" : ""
              }`}
            >
              <span className="gmp-pop flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lime-400/15 text-lime-600 dark:text-lime-400">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold leading-snug">{toast.title}</span>
                {toast.description && (
                  <span className="mt-0.5 block text-xs leading-snug text-[var(--text-secondary)]">
                    {toast.description}
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss"
                className="shrink-0 rounded-lg p-1 text-[var(--text-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Confetti (hand-written canvas, brand colours only)                  */
/* ------------------------------------------------------------------ */

function confettiColours(): string[] {
  if (typeof window === "undefined") return ["#B8F135", "#FF5A3C", "#FFB03A", "#F4F6F3"];
  const styles = window.getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) =>
    styles.getPropertyValue(name).trim() || fallback;
  return [
    read("--accent", "#B8F135"),
    read("--muscle-primary", "#FF5A3C"),
    read("--muscle-secondary", "#FFB03A"),
    "#F4F6F3",
  ];
}

export function ConfettiBurst({ pieces = 90 }: { pieces?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement;
    const width = parent?.clientWidth ?? window.innerWidth;
    const height = parent?.clientHeight ?? window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const colours = confettiColours();
    interface Piece {
      x: number; y: number; vx: number; vy: number;
      w: number; h: number; rot: number; vr: number; colour: string; circle: boolean;
    }
    const burst: Piece[] = Array.from({ length: pieces }, () => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 5 + Math.random() * 7;
      return {
        x: width / 2 + (Math.random() - 0.5) * width * 0.3,
        y: height * 0.32,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        w: 5 + Math.random() * 6,
        h: 3 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        colour: colours[Math.floor(Math.random() * colours.length)],
        circle: Math.random() < 0.3,
      };
    });

    let raf = 0;
    const start = performance.now();
    const frame = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);
      const fade = elapsed > 1600 ? Math.max(0, 1 - (elapsed - 1600) / 700) : 1;
      for (const p of burst) {
        p.vy += 0.22; // gravity
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.colour;
        if (p.circle) {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      if (elapsed < 2400) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, width, height);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [pieces]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Celebration modal (workout complete / big milestones)               */
/* ------------------------------------------------------------------ */


/**
 * Lock page scroll while a modal is open (html + body — iOS Safari
 * ignores body-only locks) and always restore on close/unmount.
 */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    const prevHtml = html.style.overflow;
    const prevBody = document.body.style.overflow;
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [active]);
}

export interface CelebrationStat {
  label: string;
  value: number;
  suffix?: string;
  format?: (n: number) => string;
}

export function CelebrationModal({
  title,
  subtitle,
  stats,
  prs = [],
  streakDays,
  primaryLabel = "Done",
  onClose,
}: {
  title: string;
  subtitle?: string;
  stats: CelebrationStat[];
  prs?: string[];
  streakDays?: number;
  primaryLabel?: string;
  onClose: () => void;
}) {
  useScrollLock(true);
  useEffect(() => {
    haptic([18, 40, 18]);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Portal to <body>: an ancestor with an animation transform (tab-enter)
  // would otherwise become the containing block for this fixed overlay,
  // stretching the blurred backdrop over the whole page with the card
  // centred far off-screen — the "stuck blurred" bug.
  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      className="gmp-modal-backdrop fixed inset-0 z-[80] flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="gmp-modal-card relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-lime-400/30 bg-[var(--bg-card)] p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <ConfettiBurst />

        {/* Animated checkmark: ring sweeps in, tick draws itself. */}
        <div className="relative mx-auto h-20 w-20">
          <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
            <circle
              cx="40" cy="40" r="35" fill="none"
              stroke="var(--accent)" strokeWidth="4" strokeLinecap="round"
              strokeDasharray="220" strokeDashoffset="220"
              className="gmp-check-ring"
              transform="rotate(-90 40 40)"
            />
            <path
              d="M26 41 L36 51 L55 30" fill="none"
              stroke="var(--accent)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray="48" strokeDashoffset="48"
              className="gmp-check-tick"
            />
          </svg>
        </div>

        <h2 className="relative mt-3 text-2xl font-extrabold tracking-tight">{title}</h2>
        {subtitle && (
          <p className="relative mt-1 text-sm text-[var(--text-secondary)]">{subtitle}</p>
        )}

        {typeof streakDays === "number" && streakDays > 0 && (
          <p className="relative mt-3 inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--flame)_15%,transparent)] px-3.5 py-1.5 text-sm font-bold text-[var(--flame)]">
            <Flame className="gmp-flame h-4 w-4" />
            {streakDays}-day streak
          </p>
        )}

        <div className="relative mt-5 grid grid-cols-3 gap-3">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className="gmp-stagger rounded-2xl bg-[var(--bg-elevated)] p-3"
              style={{ animationDelay: `${150 + i * 90}ms` }}
            >
              <p className="text-xl font-extrabold">
                <CountUp value={stat.value} format={stat.format} />
                {stat.suffix && <span className="text-xs font-semibold text-[var(--text-secondary)]"> {stat.suffix}</span>}
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {prs.length > 0 && (
          <div className="gmp-stagger relative mt-4 rounded-2xl bg-lime-400/10 p-3 text-left" style={{ animationDelay: "450ms" }}>
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-lime-600 dark:text-lime-400">
              <Trophy className="h-4 w-4" /> New personal record{prs.length > 1 ? "s" : ""}
            </p>
            <ul className="mt-1 space-y-0.5 text-sm font-semibold">
              {prs.map((pr) => (
                <li key={pr}>{pr}</li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="gmp-btn-primary relative mt-6 w-full"
          autoFocus
        >
          {primaryLabel}
        </button>
      </div>
    </div>,
    document.body
  );
}

/** Small volt ring that bursts outward once — set-logged feedback. */
export function RingBurst() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <span className="gmp-ring-burst block h-8 w-8 rounded-full border-2 border-lime-400" />
    </span>
  );
}
