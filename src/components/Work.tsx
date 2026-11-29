"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/projects";

const EMOJI: Record<string, string> = {
  WordPress: "📝",
  "HTML/CSS": "🌐",
  JavaScript: "⚙️",
  "React.js": "⚛️",
  "Next.js": "▲",
  "Tailwind CSS": "🎨",
  Bootstrap: "🅱️",
  "Canva Designs": "🖌️",
  "Graphic Design": "✨",
  "AI Agents & Automation": "✦",
  "Test Automation": "🧪",
  SEO: "📈",
  "AEO & GEO": "🔍",
};

const GROUP: Record<string, string> = {
  WordPress: "Web Development",
  "HTML/CSS": "Web Development",
  JavaScript: "Web Development",
  "React.js": "Web Development",
  "Next.js": "Web Development",
  "Tailwind CSS": "Web Development",
  Bootstrap: "Web Development",
  "Canva Designs": "Design",
  "Graphic Design": "Design",
  "AI Agents & Automation": "AI & Testing",
  "Test Automation": "AI & Testing",
  SEO: "SEO",
  "AEO & GEO": "SEO",
};

const GROUPS = ["All", "Web Development", "Design", "AI & Testing", "SEO"];

const emoji = (p: Project) => EMOJI[p.category] ?? "📁";
const inGroup = (p: Project, g: string) => g === "All" || GROUP[p.category] === g;

function Badge({ p }: { p: Project }) {
  return (
    <span className={"bd" + (p.kind === "mine" ? " rl" : "")}>
      {p.kind === "mine" ? "MY WORK" : "DEMO"}
    </span>
  );
}

function Links({ p }: { p: Project }) {
  if (p.kind === "mine" && !p.demoUrl && !p.githubUrl) {
    return <span className="nl">Website no longer live</span>;
  }
  const ext = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <>
      <a
        className="lk"
        href={p.demoUrl ?? "#work"}
        {...(p.demoUrl ? ext : {})}
      >
        {p.demoUrl ? "Live demo ↗" : "Live demo (add link)"}
      </a>
      <a
        className="lk"
        href={p.githubUrl ?? "#work"}
        style={{ color: "var(--mut)" }}
        {...(p.githubUrl ? ext : {})}
      >
        {p.githubUrl ? "GitHub ↗" : "GitHub (add link)"}
      </a>
    </>
  );
}

export default function Work({ projects }: { projects: Project[] }) {
  const [group, setGroup] = useState("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const pvRef = useRef<HTMLDivElement>(null);

  const list = projects.filter((p) => inGroup(p, group));
  const open = projects.find((p) => p.id === openId) ?? null;
  const hover = projects.find((p) => p.id === hoverId) ?? null;
  const showPreview = !!hover && !open;

  // Escape closes the drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // hover preview card follows the cursor smoothly
  useEffect(() => {
    let px = 0;
    let py = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    const onMove = (e: MouseEvent) => {
      px = e.clientX;
      py = e.clientY;
    };
    document.addEventListener("mousemove", onMove);
    const loop = () => {
      const pv = pvRef.current;
      if (pv) {
        cx += (px - cx) * 0.14;
        cy += (py - cy) * 0.14;
        const x = Math.max(10, Math.min(cx + 28, window.innerWidth - 270));
        const y = Math.max(10, Math.min(cy + 18, window.innerHeight - pv.offsetHeight - 10));
        const rot = Math.max(-4, Math.min(4, (px - cx) * 0.05));
        pv.style.transform = `translate3d(${x}px,${y}px,0) rotate(${rot}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousemove", onMove);
    };
  }, []);

  const tilt = (e: React.MouseEvent<HTMLDivElement>) => {
    const c = e.currentTarget;
    const b = c.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    c.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
    c.style.setProperty("--mx", e.clientX - b.left + "px");
    c.style.setProperty("--my", e.clientY - b.top + "px");
  };

  return (
    <section id="work">
      <div className="w">
        <h2 className="rv">
          My <span className="gt">Creations</span>
        </h2>
        <p className="sub rv">
          <span className="tag demo">DEMO CONTENT</span> Sample entries until you add your real
          work.
        </p>

        <div className="xtabs" id="chips">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              className={"xtb" + (g === group ? " on" : "")}
              onClick={() => setGroup(g)}
            >
              {g}
              <small>{projects.filter((p) => inGroup(p, g)).length}</small>
            </button>
          ))}
        </div>

        {projects.length === 0 ? (
          <p className="sub">Projects will appear here soon.</p>
        ) : (
          <div className="grid" id="proj">
            {list.map((p, i) => (
              <div
                key={p.id}
                className={"xc" + (p.kind === "mine" ? " mine" : "") + (p.id === openId ? " sel" : "")}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setOpenId(p.id);
                  setHoverId(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setOpenId(p.id);
                    setHoverId(null);
                  }
                }}
                onMouseEnter={() => setHoverId(p.id)}
                onMouseMove={tilt}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "";
                  setHoverId(null);
                }}
              >
                <div className="xi" style={{ animationDelay: i * 60 + "ms" }}>
                  <div className="xt">
                    <span className="xn">{(i < 9 ? "0" : "") + (i + 1)}</span>
                    <Badge p={p} />
                  </div>
                  <div className="xe">{emoji(p)}</div>
                  <div className="cat">{p.category}</div>
                  <h3>{p.title}</h3>
                  <div className="xb">
                    <span>View details</span>
                    <span className="xg">→</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* hover preview */}
      <div id="pv" ref={pvRef} className={showPreview ? "on" : ""}>
        {hover && (
          <>
            <div className="xs">{emoji(hover)}</div>
            <Badge p={hover} />
            <h3 style={{ margin: "8px 0 2px", fontSize: "1.05rem" }}>{hover.title}</h3>
            <div className="cat">{hover.category}</div>
            <p>{hover.description}</p>
          </>
        )}
      </div>

      {/* details drawer */}
      <div id="bk" className={open ? "on" : ""} onClick={() => setOpenId(null)} />
      <aside id="dr" className={open ? "on" : ""} aria-label="Project details">
        {open && (
          <>
            <button className="xx" type="button" aria-label="Close" onClick={() => setOpenId(null)}>
              ✕
            </button>
            <div className="xs">{emoji(open)}</div>
            <Badge p={open} />
            <div className="cat" style={{ marginTop: 12 }}>
              {open.category}
            </div>
            <h2>{open.title}</h2>
            <p className="xd">{open.description}</p>
            <ul className="xf">
              {open.features.map((f) => (
                <li key={f}>✓ {f}</li>
              ))}
            </ul>
            <div>
              {open.tech.map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
            </div>
            <div style={{ marginTop: 16 }}>
              <Links p={open} />
            </div>
          </>
        )}
      </aside>
    </section>
  );
}
