"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";

/** Elegant fade-and-rise reveal when scrolled into view. */
export function Reveal({
  delay = 0,
  y = 22,
  once = true,
  children,
  ...rest
}: { delay?: number; y?: number; once?: boolean } & HTMLMotionProps<"div">) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y, filter: "blur(4px)" }}
      whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once, margin: "-60px" }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
