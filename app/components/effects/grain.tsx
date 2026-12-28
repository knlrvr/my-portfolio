"use client";

import { useEffect, useRef } from "react";

export const Grain = () => {
  const grainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grain = grainRef.current;
    if (!grain) return;

    const keyframesX = [
      "0%",
      "-5%",
      "-15%",
      "7%",
      "-5%",
      "-15%",
      "15%",
      "0%",
      "3%",
      "-10%",
    ];
    const keyframesY = [
      "0%",
      "-10%",
      "5%",
      "-25%",
      "25%",
      "10%",
      "0%",
      "15%",
      "35%",
      "10%",
    ];
    let i = 0;

    const interval = setInterval(() => {
      grain.style.transform = `translateX(${
        keyframesX[i % keyframesX.length]
      }) translateY(${keyframesY[i % keyframesY.length]})`;

      i++;
    }, 50);

    return () => clearInterval(interval);
  }, []);

  // Deliberately larger than the viewport. Safari tints its toolbars from fixed
  // elements, and for viewport-sized ones it keeps the first color it saw until
  // reload, so the toolbars ignore theme changes. Oversized ones are skipped.
  return (
    <div className="pointer-events-none fixed -inset-[10%] overflow-hidden z-[9999]">
      <div
        ref={grainRef}
        className="absolute inset-[-200%] h-[400%] w-[400%] bg-[url('/framernoise.png')] bg-size-[256px] bg-top-left opacity-3 dark:opacity-3"
      />
    </div>
  );
};