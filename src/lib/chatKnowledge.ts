// What the AIgnite chatbot knows. EDIT THIS FILE when your services, FAQ or builder status change.
// Rule: only write facts that are true and already public on your site. No prices unless you add them yourself.

export const KNOWLEDGE = `About: AIgnite Digital is the freelance digital studio of Ruqia Anjum, a Front-End Developer in Peshawar, Pakistan. She started her career at Markitech.ai in December 2021 and builds fast, responsive web apps with React.js and Next.js, plus WordPress sites, test automation and backend integration.

Services (7):
1. Web Development: fast, modern websites built with clean code (HTML5, CSS3, JavaScript, React.js, Next.js). Deliverables: landing pages, business websites, redesigns and bug fixes.
2. CSS Frameworks & UI: pixel-perfect interfaces from Figma designs (Tailwind CSS, Bootstrap, Figma). Deliverables: Figma to HTML, React or Next.js, custom layouts, UI component sets.
3. WordPress: easy-to-manage websites and online stores (WordPress, Elementor, WooCommerce). Deliverables: business or portfolio site, blog or online store, speed optimization.
4. Canva & Graphic Design: designs that make a brand look professional. Deliverables: social media posts, flyers, banners and CVs, logo and brand kit.
5. AI Solutions & Automation: smart assistants and workflows (AI APIs, chatbots, automation tools). Deliverables: AI chatbot or agent, workflow automation, AI feature integration.
6. SEO, AEO & GEO: be found on Google and in AI answers. No ranking guarantees. Deliverables: SEO audit report, on-page and technical fixes, FAQ and schema markup.
7. Test Automation: catch bugs early with automated tests. Deliverables: automated test scripts, test reports, test plan and checklist.

Working process: 1) Discover: goals, audience and scope. 2) Design: wireframes and visual direction. 3) Develop: build, test and optimize. 4) Launch & support: deploy, train and maintain.

FAQ:
- How long does a website take? A landing page can take a few days; larger sites take several weeks depending on scope.
- Do you guarantee search rankings? No. Nobody can honestly guarantee rankings. The focus is on proven best practices and measurable improvements.
- Can I edit the site myself later? Yes. A CMS or admin dashboard can be added so you manage content yourself.

Prices: prices are not listed on the website and depend on the project. For a quote, use the contact form in the Contact section of this website.

Contact: use the contact form in the Contact section of this website.

AI Portfolio Builder: a tool where a visitor enters their details, picks a template, lets AI write the content, then saves, downloads or publishes the portfolio page. It is a new feature that is not open to the public yet. To ask about early access, use the contact form.`;

export const QUICK = ["What services do you offer?", "How long does a website take?", "What is the AI Portfolio Builder?"];

type Entry = { keys: string[]; answer: string };

// Offline answers (used when there is no AI key, or the daily AI limit is reached).
const ENTRIES: Entry[] = [
  { keys: ["price", "cost", "quote", "how much", "rate", "kitna", "qeemat", "budget", "charge"],
    answer: "Prices are not listed on the website because they depend on the project. For a quote, please use the contact form in the Contact section." },
  { keys: ["guarantee", "rank", "first page", "number 1"],
    answer: "No. Nobody can honestly guarantee search rankings. The focus is on proven best practices and measurable improvements." },
  { keys: ["how long", "timeline", "how many days", "weeks", "deadline", "kitna time", "kitne din", "delivery"],
    answer: "A landing page can take a few days; larger sites take several weeks depending on scope." },
  { keys: ["edit", "update the site", "cms", "dashboard", "manage content", "myself"],
    answer: "Yes. A CMS or admin dashboard can be added so you can manage the content yourself." },
  { keys: ["process", "how do you work", "steps", "how does it work", "workflow of"],
    answer: "The process has 4 steps: Discover (goals, audience and scope), Design (wireframes and visual direction), Develop (build, test and optimize), and Launch & support (deploy, train and maintain)." },
  { keys: ["portfolio builder", "builder", "create my portfolio", "student", "template", "portfolio banana"],
    answer: "The AI Portfolio Builder lets you enter your details, pick a template, let AI write your content, and then save, download or publish your portfolio page. It is a new feature and not open to the public yet. To ask about early access, please use the contact form." },
  { keys: ["wordpress", "woocommerce", "elementor", "online store", "shop"],
    answer: "WordPress: easy-to-manage websites and online stores using WordPress, Elementor and WooCommerce. Deliverables include business or portfolio sites, blogs or online stores, and speed optimization." },
  { keys: ["seo", "aeo", "geo", "google", "search engine"],
    answer: "SEO, AEO & GEO helps you be found on Google and in AI answers (no ranking guarantees). Deliverables include an SEO audit report, on-page and technical fixes, and FAQ and schema markup." },
  { keys: ["test automation", "testing", "qa", "bugs", "regression"],
    answer: "Test Automation catches bugs early. Deliverables include automated test scripts, test reports, and a test plan and checklist." },
  { keys: ["canva", "graphic", "logo", "flyer", "brand", "banner", "design"],
    answer: "Canva & Graphic Design: social media posts, flyers, banners and CVs, plus a logo and brand kit, all in a consistent brand look." },
  { keys: ["chatbot", "automation", "ai solution", "ai agent", "workflow"],
    answer: "AI Solutions & Automation: AI chatbots or agents, workflow automation, and AI feature integration, customised to your business." },
  { keys: ["figma", "tailwind", "bootstrap", "ui ", "css"],
    answer: "CSS Frameworks & UI: pixel-perfect interfaces from your Figma designs using Tailwind CSS or Bootstrap, as HTML, React or Next.js, with reusable UI components." },
  { keys: ["react", "next.js", "nextjs", "web development", "website", "landing page", "web app"],
    answer: "Web Development: fast, modern, responsive websites built with HTML5, CSS3, JavaScript, React.js and Next.js. Deliverables include landing pages, business websites, redesigns and bug fixes." },
  { keys: ["services", "what do you do", "what can you", "offer", "kya karte", "kaam"],
    answer: "There are 7 services: Web Development, CSS Frameworks & UI, WordPress, Canva & Graphic Design, AI Solutions & Automation, SEO (AEO & GEO), and Test Automation. Ask me about any of them." },
  { keys: ["who are you", "who is ruqia", "about", "ruqia", "peshawar", "markitech"],
    answer: "AIgnite Digital is the freelance studio of Ruqia Anjum, a Front-End Developer in Peshawar, Pakistan, working with React.js and Next.js, WordPress, test automation and backend integration since December 2021." },
  { keys: ["contact", "hire", "email", "whatsapp", "phone", "reach", "rabta", "project"],
    answer: "Please use the contact form in the Contact section of this website to tell Ruqia about your project." },
  { keys: ["hello", "hi ", "hey", "salam", "assalam", "thanks", "thank you", "shukria"],
    answer: "Hello! I'm the AIgnite assistant (an AI). Ask me about services, how a project works, timelines, or the AI Portfolio Builder." },
];

export const DEFAULT_REPLY =
  "I'm not sure about that. I can help with services, how a project works, timelines and the AI Portfolio Builder. For anything else, or for a quote, please use the contact form in the Contact section.";

export function fallbackAnswer(message: string): string {
  const m = " " + message.toLowerCase() + " ";
  let best: Entry | null = null;
  let score = 0;
  for (const e of ENTRIES) {
    const s = e.keys.reduce((n, k) => n + (m.includes(k) ? k.length : 0), 0);
    if (s > score) {
      score = s;
      best = e;
    }
  }
  return best ? best.answer : DEFAULT_REPLY;
}

export type ChatMsg = { role: "user" | "assistant"; content: string };

// Never trust the browser: only user/assistant roles, short texts, last 6 messages, must end with a user message.
export function cleanMessages(raw: unknown): ChatMsg[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 30) return null;
  const out: ChatMsg[] = [];
  for (const x of raw) {
    const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
    if (o.role !== "user" && o.role !== "assistant") return null;
    if (typeof o.content !== "string") return null;
    const content = o.content.trim().slice(0, 500);
    if (!content) return null;
    out.push({ role: o.role, content });
  }
  const last = out.slice(-6);
  while (last.length && last[0].role !== "user") last.shift();
  if (!last.length || last[last.length - 1].role !== "user") return null;
  return last;
}
