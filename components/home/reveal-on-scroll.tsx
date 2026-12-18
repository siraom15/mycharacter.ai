"use client";

import { useEffect } from "react";

/**
 * Sections marked data-reveal fade up the first time they scroll into view. The hidden
 * starting state only applies under html.js, which this sets once the observer runs,
 * and never with reduced motion, so content is always visible if scripts or motion are off.
 */
export function RevealOnScroll() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    // Sections already on screen show straight away instead of hiding and fading back in.
    const vh = window.innerHeight;
    items.forEach((el) => {
      if (el.getBoundingClientRect().top < vh * 0.9) el.classList.add("is-in");
      else io.observe(el);
    });
    document.documentElement.classList.add("js");
    return () => {
      io.disconnect();
      document.documentElement.classList.remove("js");
    };
  }, []);
  return null;
}
