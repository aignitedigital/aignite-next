"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

const NOTE =
  "Your inquiry is saved securely. Prefer a quick chat? Message me on WhatsApp.";
const SERVICES = [
  "Web Development",
  "WordPress",
  "Canva & Graphic Design",
  "AI Automation",
  "Test Automation",
  "SEO",
];
const BUDGETS = ["Under $500", "$500–$2,000", "$2,000+"];

export default function Contact() {
  const [errs, setErrs] = useState({ n: "", e: "", d: "" });
  const [msg, setMsg] = useState(NOTE);
  const [sending, setSending] = useState(false);

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get("name") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const message = String(fd.get("message") ?? "").trim();
    const service = String(fd.get("service") ?? "");
    const budget = String(fd.get("budget") ?? "");
    const honeypot = String(fd.get("website") ?? "");

    const next = {
      n: name.length >= 2 ? "" : "Please enter your name",
      e: /^\S+@\S+\.\S+$/.test(email) ? "" : "Enter a valid email",
      d:
        message.length >= 10
          ? ""
          : "Please describe your project (10+ characters)",
    };
    setErrs(next);
    if (next.n || next.e || next.d) return;

    if (honeypot) {
      setMsg("Thank you! Your inquiry was sent.");
      return;
    }

    setSending(true);
    const { error } = await supabase
      .from("inquiries")
      .insert({ name, email, service, budget, message });
    setSending(false);

    if (error) {
      setMsg(
        "Sorry, something went wrong. Please message me on WhatsApp at +92 336 4150052 or email aignitedigital3@gmail.com.",
      );
    } else {
      setMsg(
        "Thank you! Your inquiry was sent. I will get back to you by email.",
      );
      form.reset();
    }
  }

  return (
    <section id="contact">
      <div className="w">
     <div className="ca rv" suppressHydrationWarning>
          <div className="info">
            <h2>
              Let’s Build <span className="gt">Something Great</span>
            </h2>
            <p>
              Want to hire me for a website, design or AI project? Tell me about
              it, or reach me directly.
            </p>
            <a
              className="btn"
              href="https://wa.me/923364150052"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
           
          </div>
          <form id="f" noValidate onSubmit={onSubmit}>
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{
                position: "absolute",
                left: -9999,
                width: 1,
                height: 1,
                opacity: 0,
              }}
            />
            <div className="f2">
              <div>
                <div className="fl">
                  <input
                    id="n"
                    name="name"
                    placeholder=" "
                    autoComplete="name"
                  />
                  <label htmlFor="n">Full name</label>
                </div>
                <div className="err">{errs.n}</div>
              </div>
              <div>
                <div className="fl">
                  <input
                    id="e"
                    name="email"
                    type="email"
                    placeholder=" "
                    autoComplete="email"
                  />
                  <label htmlFor="e">Email</label>
                </div>
                <div className="err">{errs.e}</div>
              </div>
            </div>
            <div className="f2">
              <div className="fl">
                <select id="s" name="service">
                  {SERVICES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <label htmlFor="s">Service</label>
              </div>
              <div className="fl">
                <select id="bu" name="budget">
                  {BUDGETS.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
                <label htmlFor="bu">Budget</label>
              </div>
            </div>
            <div>
              <div className="fl">
                <textarea id="d" name="message" rows={4} placeholder=" " />
                <label htmlFor="d">Project description</label>
              </div>
              <div className="err">{errs.d}</div>
            </div>
            <button className="btn" type="submit" disabled={sending}>
              {sending ? "Sending..." : "Send Inquiry"}
            </button>
            <p className="sub" style={{ margin: 0, fontSize: ".8rem" }}>
              {msg}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
