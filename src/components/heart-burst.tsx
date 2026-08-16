"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";

import { HeartIcon } from "@/components/icons";

const PARTICLES = 10;

/** Салют из сердечек в точке клика — награда за найденный вкладыш. */
export function HeartBurst({
  x,
  y,
  onDone,
}: {
  x: number;
  y: number;
  onDone: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onDone, 1000);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      className="pointer-events-none fixed z-50"
      style={{ left: x, top: y }}
      aria-hidden="true"
    >
      {Array.from({ length: PARTICLES }, (_, index) => {
        const angle = (index / PARTICLES) * Math.PI * 2;
        const distance = 55 + Math.random() * 45;
        return (
          <motion.span
            key={index}
            className="absolute"
            style={{ color: index % 2 ? "#ff8fab" : "#f2295b" }}
            initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
            animate={{
              x: Math.cos(angle) * distance,
              y: Math.sin(angle) * distance - 20,
              scale: 0.4 + Math.random() * 0.7,
              opacity: 0,
            }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <HeartIcon className="h-4 w-4" />
          </motion.span>
        );
      })}
    </div>
  );
}
