"use client";

import { MotionConfig } from "framer-motion";

/** Movement is skipped for visitors whose device asks for reduced motion. */
export default function MotionSettings({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
