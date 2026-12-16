"use client";

import { useEffect } from "react";

/** Must match the `.screen` media query in globals.css. */
const query = "(min-width: 1001px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";

/** Scroll positions that each show one whole block; a block taller than the window gets a second stop at its end. */
function findStops(): number[] {
  const header = document.querySelector(".site-header")?.clientHeight ?? 0;
  const room = window.innerHeight - header;
  const end = document.documentElement.scrollHeight - window.innerHeight;
  const stops = [0, end];
  for (const block of document.querySelectorAll(".screen")) {
    const box = block.getBoundingClientRect();
    const top = box.top + window.scrollY - header;
    stops.push(top);
    if (box.height > room + 24) stops.push(top + box.height - room);
  }
  return [...new Set(stops.map((stop) => Math.round(Math.min(Math.max(stop, 0), end))))].sort((a, b) => a - b);
}

/** On desktop, one turn of the wheel moves to the next block. Touch, keyboard and the scrollbar stay native. */
export function ScreenScroll() {
  useEffect(() => {
    const desktop = window.matchMedia(query);
    let moving = false;
    let lastDelta = 0;
    let lastTime = 0;
    let timer: ReturnType<typeof setTimeout>;

    const finish = () => {
      clearTimeout(timer);
      moving = false;
    };

    const onWheel = (event: WheelEvent) => {
      if (!desktop.matches || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const field = event.target instanceof Element ? event.target.closest("textarea") : null;
      if (field && field.scrollHeight > field.clientHeight) return;

      event.preventDefault();
      const delta = Math.abs(event.deltaY);
      // A touchpad keeps sending ever smaller steps after the fingers lift; those are not a new turn.
      const isInertia = event.timeStamp - lastTime < 120 && delta < lastDelta;
      lastDelta = delta;
      lastTime = event.timeStamp;
      if (moving || isInertia || delta < 4) return;

      const position = window.scrollY;
      const stops = findStops();
      const next = event.deltaY > 0 ? stops.find((stop) => stop > position + 8) : stops.findLast((stop) => stop < position - 8);
      if (next === undefined) return;
      moving = true;
      timer = setTimeout(finish, 1200);
      window.scrollTo({ top: next, behavior: "smooth" });
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    document.addEventListener("scrollend", finish);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("wheel", onWheel);
      document.removeEventListener("scrollend", finish);
    };
  }, []);

  return null;
}
