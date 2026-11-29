"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function Effects() {
  const pathname = usePathname();

  useEffect(() => {
    const glow = document.getElementById("glow");
    const pg = document.getElementById("pg");

    const onMove = (e: MouseEvent) => {
      if (glow) {
        glow.style.left = e.clientX + "px";
        glow.style.top = e.clientY + "px";
      }
      const target = e.target as Element | null;
      const card = target?.closest?.(".card") as HTMLElement | null;
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
      }
    };

    const onScroll = () => {
      const h = document.documentElement;
      if (pg) {
        pg.style.width =
          (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100 + "%";
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".rv").forEach((el) => io.observe(el));

    document.addEventListener("mousemove", onMove);
    window.addEventListener("scroll", onScroll);
    return () => {
      io.disconnect();
      document.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return null;
}
