import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

/**
 * Mini-site: Cute Birthday Greeting (UA)
 * - Tech: React + Tailwind + Framer Motion + canvas-confetti
 * - Mobile-first; tuned for iPhone 14 (390x844) but scales to any screen
 * - Features:
 *   • Personalized greeting with name input
 *   • Confetti bursts + floating hearts
 *   • Pop-the-balloons mini game that unlocks a secret wish
 *   • Cat GIF carousel (swipeable)
 *   • "Open the present" big moment with confetti & sparkles
 *   • Share button via Web Share API (if supported)
 *
 * Tip: In a real app, host GIFs locally or via your CDN. Here we hotlink a few.
 */

const CAT_GIFS: string[] = [
  // Милий, безпечний для роботи набір котиків 🐾
  "https://media.giphy.com/media/JIX9t2j0ZTN9S/giphy.gif",
  "https://media.giphy.com/media/mlvseq9yvZhba/giphy.gif",
  "https://media.giphy.com/media/cODtmm19jmTv2/giphy.gif",
  "https://media.giphy.com/media/xMLhn5LOHoDio/giphy.gif",
  "https://media.giphy.com/media/e5h82NshnIh1UXBK5k/giphy.gif",
  "https://media.giphy.com/media/vMbC8xqhIf9ny/giphy.gif",
  "https://media.giphy.com/media/rKXMcNU7IXdWU/giphy.gif",
  "https://media.giphy.com/media/cgIYAK8iyUISyrNvbQ/giphy.gif",
  "https://media.giphy.com/media/SVlKRhAgd5bBLemzfX/giphy.gif",
  "https://media.giphy.com/media/B5Mwjruxctapi/giphy.gif",
];

// Random helper
const rnd = (min: number, max: number) => Math.random() * (max - min) + min;

// Fire a nice confetti burst
function boomConfetti(x = 0.5, y = 0.6, particleCount = 150) {
  confetti({
    particleCount,
    spread: 70,
    origin: { x, y },
    disableForReducedMotion: true,
  });
  confetti({
    particleCount: Math.max(80, particleCount * 0.6),
    spread: 120,
    startVelocity: 35,
    scalar: 0.8,
    origin: { x, y },
    disableForReducedMotion: true,
  });
}

// Floating hearts overlay (CSS-only via generated span elements)
function HeartsOverlay() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = containerRef.current!;
    const hearts: HTMLSpanElement[] = [];
    let running = true;
    const addHeart = () => {
      if (!running) return;
      const h = document.createElement("span");
      h.className =
        "absolute bottom-[-40px] text-2xl select-none will-change-transform";
      h.textContent = Math.random() > 0.5 ? "💖" : "💗";
      h.style.left = `${rnd(0, 100)}%`;
      h.style.opacity = String(rnd(0.4, 0.9));
      const duration = rnd(6, 10);
      h.style.animation = `floatUp ${duration}s linear forwards`;
      el.appendChild(h);
      hearts.push(h);
      setTimeout(() => h.remove(), duration * 1000 + 300);
    };
    const id = setInterval(addHeart, 600);
    return () => {
      running = false;
      clearInterval(id);
      hearts.forEach((h) => h.remove());
    };
  }, []);
  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    />
  );
}

// Balloon mini-game
interface Balloon {
  id: number;
  x: number;
  delay: number;
  speed: number;
  popped: boolean;
  color: string;
}
const BALLOON_COLORS = [
  "#FF6B6B",
  "#FFD93D",
  "#6BCB77",
  "#4D96FF",
  "#B084CC",
  "#FF8FAB",
];

function BalloonsGame({ onWin }: { onWin: () => void }) {
  const [balloons, setBalloons] = useState<Balloon[]>(() =>
    Array.from({ length: 7 }).map((_, i) => ({
      id: i,
      x: rnd(8, 85),
      delay: rnd(0, 4),
      speed: rnd(7, 12),
      popped: false,
      color: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
    }))
  );
  const poppedCount = balloons.filter((b) => b.popped).length;

  useEffect(() => {
    if (poppedCount >= balloons.length) {
      onWin();
    }
  }, [poppedCount, balloons.length, onWin]);

  const pop = (id: number, e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setBalloons((prev) =>
      prev.map((b) => (b.id === id ? { ...b, popped: true } : b))
    );
    boomConfetti(Math.random(), 0.7, 80);
  };

  return (
    <div className="relative h-72 w-full overflow-hidden">
      {balloons.map((b) => (
        <AnimatePresence key={b.id}>
          {!b.popped && (
            <motion.div
              className="absolute bottom-[-120px] flex flex-col items-center"
              initial={{ y: 0 }}
              animate={{ y: -580 }}
              transition={{
                duration: b.speed,
                ease: "linear",
                delay: b.delay,
                repeat: Infinity,
              }}
              style={{ left: `${b.x}%` }}
            >
              <motion.button
                whileTap={{ scale: 0.6, rotate: rnd(-15, 15) }}
                onClick={(e) => pop(b.id, e)}
                onTouchStart={(e) => pop(b.id, e)}
                className="relative h-16 w-12 rounded-full"
                style={{
                  background: b.color,
                  boxShadow: "0 10px 20px rgba(0,0,0,0.15)",
                }}
              >
                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-sm text-white/80">
                  ⬇
                </span>
                <span className="absolute inset-x-2 top-2 h-4 rounded-full bg-white/30" />
              </motion.button>
              <div className="h-6 w-[2px] bg-white/70" />
              <div className="-mt-1 h-2 w-2 rotate-45 border-l border-t border-white/70" />
            </motion.div>
          )}
        </AnimatePresence>
      ))}

      <div className="absolute right-3 top-3 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-rose-600 backdrop-blur-sm">
        Кульки: {poppedCount}/{balloons.length}
      </div>
    </div>
  );
}

// Simple typewriter reveal
function useTypewriter(fullText: string, speed = 35) {
  const [text, setText] = useState("");
  useEffect(() => {
    setText("");
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setText(fullText.slice(0, i));
      if (i >= fullText.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [fullText, speed]);
  return text;
}

// Cute replacement for input: a paw-stamp mini action
function PawCard() {
  const total = 5;
  const [count, setCount] = useState(0);

  const stamp = () => {
    setCount((c) => {
      const next = Math.min(total, c + 1);
      boomConfetti(0.5, 0.85, next === total ? 200 : 80);
      return next;
    });
  };

  return (
    <section className="rounded-2xl bg-white/70 p-4 shadow-xl backdrop-blur-md">
      <div className="text-center">
        <p className="text-sm">
          Сьогодні святкуємо дн <span className="font-bold">Софії</span>! 🎂💖
        </p>
        <p className="mt-1 text-xs text-rose-700/70">
          Постав лапку {total} разів, щоб увімкнути режим обіймашок.
        </p>
        <div className="mt-3 flex items-center justify-center gap-2">
          {Array.from({ length: total }).map((_, i) => (
            <motion.span
              key={i}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              🐾
            </motion.span>
          ))}
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={stamp}
          className="mt-3 rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white shadow active:scale-95"
        >
          Поставити лапку 🐾
        </motion.button>
        {count === total && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-2 text-sm font-semibold"
          >
            Режим обіймашок активовано! 🤗
          </motion.p>
        )}
      </div>
    </section>
  );
}

export default function BirthdayGreetingApp() {
  const NAME = "Кнопка";
  const [isOpened, setOpened] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [catIndex, setCatIndex] = useState(0);

  const greeting = `З Днем народження, ${NAME}!`;
  const typedGreeting = useTypewriter(greeting, 28);

  // initial confetti
  useEffect(() => {
    setTimeout(() => boomConfetti(0.5, 0.8, 180), 600);
  }, []);

  const openPresent = () => {
    setOpened(true);
    boomConfetti(0.5, 0.5, 220);
    // extra sparkle waves
    setTimeout(() => boomConfetti(0.2, 0.8, 120), 250);
    setTimeout(() => boomConfetti(0.8, 0.8, 120), 350);
  };

  const share = async () => {
    const text = `💖 ${greeting}\n\nНатисни сюди, щоб отримати вибух ніжності, котиків і конфеті!`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: greeting,
          text,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
        alert("Посилання скопійовано у буфер обміну! 💌");
      }
    } catch {
      console.log("fvni");
    }
  };

  const nextCats = () => setCatIndex((i) => (i + 1) % CAT_GIFS.length);

  return (
    <div
      className="min-h-screen w-full bg-gradient-to-b from-pink-200 via-rose-100 to-amber-100 text-rose-900 relative overflow-hidden"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)",
      }}
    >
      {/* Global styles for hearts & keyframes */}
      <style>{`
        @keyframes floatUp { from { transform: translateY(0) translateX(0); } to { transform: translateY(-120vh) translateX(${rnd(
          -40,
          40
        )}px); } }
      `}</style>

      <HeartsOverlay />

      <div className="mx-auto flex max-w-md flex-col gap-5 px-4 pb-24 pt-10">
        <header className="text-center">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-3xl font-extrabold leading-tight sm:text-4xl"
          >
            {typedGreeting}
          </motion.h1>
          <p className="mt-2 text-sm text-rose-700/80">
            Невеличка міні‑сайт-листівка тільки для тебе 🫶
          </p>
        </header>

        <PawCard />

        {/* Cat GIFs carousel */}
        <section className="rounded-2xl bg-white/60 p-3 shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold">Котики для настрою</h2>
            <button
              onClick={nextCats}
              className="text-xs underline underline-offset-2"
            >
              Ще котики
            </button>
          </div>
          <div className="mt-2 flex w-full snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
            {Array.from({ length: 5 }).map((_, idx) => {
              const i = (catIndex + idx) % CAT_GIFS.length;
              return (
                <img
                  key={i}
                  src={CAT_GIFS[i]}
                  alt="Милий котик"
                  loading="lazy"
                  className="h-44 w-64 flex-none snap-center overflow-hidden rounded-2xl object-cover ring-1 ring-rose-200"
                />
              );
            })}
          </div>
        </section>

        {/* The big present */}
        <section className="rounded-3xl bg-gradient-to-tr from-white/80 to-white/50 p-5 shadow-xl backdrop-blur-md">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-2"
            >
              <p className="text-sm text-rose-800/80">Готова до сюрпризу?</p>
              <button
                onClick={openPresent}
                className="rounded-2xl bg-amber-400 px-6 py-3 text-base font-extrabold text-rose-900 shadow-lg active:scale-95"
              >
                🎁 Відкрити подарунок
              </button>
            </motion.div>

            <AnimatePresence>
              {isOpened && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="mt-4 w-full"
                >
                  <div className="rounded-2xl border border-rose-200 bg-white/70 p-4 text-left shadow-sm">
                    <p className="text-sm leading-relaxed">
                      Кнопка, бажаю радості, неймовірних пригод і здійснення
                      усіх мрій. Нехай кожен день сяє, кожен момент приносить
                      тепло і усмішки.
                    </p>
                  </div>

                  {/* Mini-game unlocks a secret wish */}
                  <div className="mt-5">
                    <h3 className="mb-2 text-center text-sm font-semibold">
                      Лусни всі кульки, щоб відкрити таємне побажання 🎈
                    </h3>
                    <BalloonsGame onWin={() => setGameWon(true)} />
                  </div>

                  <AnimatePresence>
                    {gameWon && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mt-4 rounded-2xl bg-rose-50 p-4 text-center shadow"
                      >
                        <p className="text-base font-semibold">
                          Таємне побажання 💌
                        </p>
                        <p className="mt-1 text-sm text-rose-800/90">
                          Нехай у твоєму серці завжди живе впевненість у собі,
                          навколо — люди, що цінують. Ти варта всього
                          найкращого! 💫
                        </p>
                        <div className="mt-3 flex items-center justify-center gap-2">
                          <button
                            onClick={() => boomConfetti(0.5, 0.7, 200)}
                            className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white shadow active:scale-95"
                          >
                            Ще конфеті!
                          </button>
                          <button
                            onClick={share}
                            className="rounded-xl bg-white/80 px-4 py-2 text-sm font-semibold text-rose-700 ring-1 ring-rose-200 active:scale-95"
                          >
                            Поділитись радістю
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>
    </div>
  );
}
