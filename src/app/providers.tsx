"use client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
const client = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
export function Providers({ children }: { children: ReactNode }) {
  return <ConvexProvider client={client}><MotionConfig reducedMotion="user">{children}</MotionConfig></ConvexProvider>;
}
