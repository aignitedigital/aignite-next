"use client";

import Link from "next/link";
import { useState } from "react";

const links: [string, string][] = [
  ["About", "/#about"],
  ["Services", "/#services"],
  ["Portfolio", "/#work"],
  ["AI Builder", "/builder"],
  ["FAQ", "/#faq"],
  ["Contact", "/#contact"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <nav className={open ? "open" : ""}>
      <div className="w">
        <Link className="logo" href="/" onClick={close}>
          <b>AI</b>gnite
        </Link>
        <div className="links">
          {links.map(([label, href]) => (
            <Link key={label} href={href} onClick={close}>
              {label}
            </Link>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link className="btn p" href="/#contact" onClick={close}>
            Hire Me
          </Link>
          <button
            id="mb"
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            ☰
          </button>
        </div>
      </div>
    </nav>
  );
}
