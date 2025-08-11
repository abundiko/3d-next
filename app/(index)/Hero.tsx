// src/app/page.tsx
"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";

// Use a dynamic import with ssr: false for client-side rendering
const Scene = dynamic(() => import("./Hero.scene"), {
  ssr: false,
});

export default function Hero() {
  return (
    <main style={{ height: "100vh", width: "100vw" }}>
      <Suspense fallback={<div>Loading...</div>}>
        <Scene />
      </Suspense>
    </main>
  );
}
