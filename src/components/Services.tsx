"use client";

import { useState } from "react";

type Service = [string, string, string, string[], string[], string[]];

// [icon, title, short description, key benefits, tools, deliverables]
const SERVICES: Service[] = [
  ["💻", "Web Development", "Fast, modern websites built with clean code.", ["Responsive on every device", "Fast loading and SEO-ready", "Easy to maintain and scale"], ["HTML5", "CSS3", "JavaScript", "React.js", "Next.js"], ["Landing pages", "Business websites", "Redesigns and bug fixes"]],
  ["🧩", "CSS Frameworks & UI", "Pixel-perfect interfaces from your Figma designs.", ["Consistent design system", "Reusable UI components", "Accurate Figma to code"], ["Tailwind CSS", "Bootstrap", "Figma"], ["Figma to HTML, React or Next.js", "Custom layouts", "UI component sets"]],
  ["📝", "WordPress", "Easy-to-manage websites and online stores.", ["Edit content yourself", "Optimized speed", "Ongoing maintenance"], ["WordPress", "Elementor", "WooCommerce"], ["Business or portfolio site", "Blog or online store", "Speed optimization"]],
  ["🎨", "Canva & Graphic Design", "Designs that make your brand look professional.", ["Consistent brand look", "Editable Canva templates", "Ready for every platform"], ["Canva", "Brand identity"], ["Social media posts", "Flyers, banners and CVs", "Logo and brand kit"]],
  ["🤖", "AI Solutions & Automation", "Save time with smart assistants and workflows.", ["Automate repetitive tasks", "Instant customer replies", "Custom to your business"], ["AI APIs", "Chatbots", "Automation tools"], ["AI chatbot or agent", "Workflow automation", "AI feature integration"]],
  ["🔍", "SEO, AEO & GEO", "Be found on Google and in AI answers. No ranking guarantees.", ["Stronger technical foundation", "Clear, structured content", "Visible to AI search tools"], ["Schema markup", "Keyword research", "Site audits"], ["SEO audit report", "On-page and technical fixes", "FAQ and schema markup"]],
  ["🧪", "Test Automation", "Catch bugs early with automated tests, so your website or app works every time.", ["Fewer bugs reach your users", "Faster, repeatable testing", "Confidence when releasing updates"], ["Automated testing", "Regression testing", "QA"], ["Automated test scripts", "Test reports", "Test plan and checklist"]],
];

export default function Services() {
  const [active, setActive] = useState(0);
  const v = SERVICES[active];

  return (
    <section id="services">
      <div className="w">
        <h2 className="rv">
          My <span className="gt">Services</span>
        </h2>
        <p className="sub rv">Everything you need to grow online, in one place.</p>
        <div className="svx rv">
          <div className="svt" id="svt">
            {SERVICES.map((s, j) => (
              <button
                key={s[1]}
                type="button"
                className={j === active ? "on" : ""}
                onClick={() => setActive(j)}
              >
                <span>{s[0]}</span>
                {s[1]}
              </button>
            ))}
          </div>
          <div className="svp" id="svp" key={active}>
            <div className="ic">{v[0]}</div>
            <h3 style={{ fontSize: "1.5rem", margin: "6px 0" }}>{v[1]}</h3>
            <p>{v[2]}</p>
            <div className="sc">
              <div>
                <h4>Key benefits</h4>
                <ul className="kf">
                  {v[3].map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4>Deliverables</h4>
                <ul className="kf">
                  {v[5].map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="row" style={{ margin: "22px 0 0" }}>
              <a className="btn p" href="#contact">
                Get a Quote
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
