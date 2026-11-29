"use client";

import { useEffect, useRef, useState } from "react";

const WORDS = ["Websites", "AI Agents", "Brands", "Search Visibility", "Digital Products"];

export default function Hero() {
  const [text, setText] = useState("");
  const visRef = useRef<HTMLDivElement>(null);

  // typing effect
  useEffect(() => {
    let wi = 0;
    let ci = 0;
    let del = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const w = WORDS[wi];
      ci += del ? -1 : 1;
      setText(w.slice(0, ci));
      let t = 70;
      if (!del && ci === w.length) {
        del = true;
        t = 1400;
      } else if (del && ci === 0) {
        del = false;
        wi = (wi + 1) % WORDS.length;
        t = 300;
      }
      timer = setTimeout(tick, t);
    };
    timer = setTimeout(tick, 300);
    return () => clearTimeout(timer);
  }, []);

  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    const vs = visRef.current;
    if (!vs || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = vs.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    vs.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  };
  const onLeave = () => {
    if (visRef.current) visRef.current.style.transform = "";
  };

  return (
    <header className="hero" id="top" onMouseMove={onMove} onMouseLeave={onLeave}>
      <div className="w hg">
        <div>
          <h1>
            Transforming Ideas Into Digital Experiences With{" "}
            <span className="gt">Technology &amp; AI.</span>
          </h1>
          <p className="type">
            I build <span>{text}</span>
          </p>
          <p className="d">
            From stunning websites and creative designs to AI automation and search
            optimization, I help individuals and businesses build a powerful digital presence.
          </p>
          <div className="row">
            <a className="btn p" href="#services">Explore My Services</a>
            <a className="btn" href="#work">View My Portfolio</a>
            <a className="btn" href="#contact">Hire Me</a>
            <a className="btn" href="#ai">Create Your Portfolio with AI</a>
          </div>
        </div>
        <div className="vis" ref={visRef}>
          <div className="ring" />
          <div className="ring r2" />
          <div className="core">AI</div>
          <div className="orbit o2r">
            <i className="dt" style={{ top: 0, left: "50%" }} />
            <i
              className="dt"
              style={{
                top: "100%",
                left: "50%",
                background: "#22d3ee",
                boxShadow: "0 0 14px #22d3ee,0 0 26px #22d3ee",
              }}
            />
          </div>
          <div className="orbit">
            <div className="nd" style={{ top: 0, left: "50%" }}><span>⚡ Web Dev</span></div>
            <div className="nd" style={{ top: "50%", left: "100%" }}><span>✦ AI Agents</span></div>
            <div className="nd" style={{ top: "100%", left: "50%" }}><span>🎨 Canva Design</span></div>
            <div className="nd" style={{ top: "50%", left: 0 }}><span>🔍 SEO · AEO · GEO</span></div>
          </div>
        </div>
      </div>
    </header>
  );
}
