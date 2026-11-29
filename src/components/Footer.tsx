import type { CSSProperties } from "react";

type Social = {
  name: string;
  href: string;
  color: string;
  filled?: boolean;
  icon: React.ReactNode;
};

const socials: Social[] = [
  {
    name: "X",
    href: "https://x.com/ruqia_anjum",
    color: "#1d9bf0",
    filled: true,
    icon: (
      <>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/ruqia-anjum-35531820a/",
    color: "#0a66c2",
    icon: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
  {
    name: "GitHub",
    href: "https://github.com/aignitedigital",
    color: "#8b5cff",
    icon: (
      <>
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </>
    ),
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/923364150052",
    color: "#25d366",
    icon: (
      <>
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
        <path d="M9 9.5c.3 2.3 2.2 4.2 4.5 4.8l1.2-1.2-1.8-1-.8.8a4 4 0 0 1-1.6-1.6l.8-.8-1-1.8z" />
      </>
    ),
  },
  {
    name: "Email",
    href: "https://mail.google.com/mail/?view=cm&fs=1&to=aignitedigital3@gmail.com&su=Project%20inquiry",
    color: "#ea4335",
    icon: (
      <>
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </>
    ),
  },
];

export default function Footer() {
  return (
    <footer>
      <div className="w">
        <div className="srow">
          {socials.map((s) => (
            <a
              key={s.name}
              className="si"
              style={{ "--c": s.color } as CSSProperties}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              title={s.name}
              aria-label={s.name}
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                aria-hidden="true"
                {...(s.filled
                  ? { fill: "currentColor" }
                  : {
                      fill: "none",
                      stroke: "currentColor",
                      strokeWidth: 2,
                      strokeLinecap: "round" as const,
                      strokeLinejoin: "round" as const,
                    })}
              >
                {s.icon}
              </svg>
            </a>
          ))}
        </div>
        <p style={{ margin: "0 0 12px" }}>
          <a
            href="https://mail.google.com/mail/?view=cm&fs=1&to=aignitedigital3@gmail.com&su=Project%20inquiry"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--tx)" }}
          >
            aignitedigital3@gmail.com
          </a>
        </p>
        © 2026 AIgnite Digital · Ruqia Anjum · <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}
