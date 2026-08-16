"use client";

import { useEffect, useState } from "react";

import { HeartIcon } from "@/components/icons";

type Bubble = {
  left: number;
  size: number;
  duration: number;
  delay: number;
};

// Сердечки генерируем на клиенте: со случайными значениями на сервере
// разметка бы не совпала при гидратации.
export function HeartsBackground() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    setBubbles(
      Array.from({ length: 14 }, () => ({
        left: Math.random() * 100,
        size: 14 + Math.random() * 26,
        duration: 16 + Math.random() * 18,
        delay: -Math.random() * 30,
      })),
    );
  }, []);

  return (
    <div className="hearts-layer" aria-hidden="true">
      {bubbles.map((bubble, index) => (
        <span
          key={index}
          className="heart-float"
          style={{
            left: `${bubble.left}%`,
            animationDuration: `${bubble.duration}s`,
            animationDelay: `${bubble.delay}s`,
          }}
        >
          <HeartIcon style={{ width: bubble.size, height: bubble.size }} />
        </span>
      ))}
    </div>
  );
}
