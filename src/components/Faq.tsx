const FAQS: [string, string][] = [
  [
    "What services do you offer?",
    "Web development, WordPress, UI development, Canva and graphic design, AI automation, and SEO including AEO and GEO.",
  ],
  [
    "How long does a website take?",
    "A landing page can take a few days; larger sites take several weeks depending on scope.",
  ],
  [
    "Do you guarantee search rankings?",
    "No. Nobody can honestly guarantee rankings. I focus on proven best practices and measurable improvements.",
  ],
  [
    "Can I edit the site myself later?",
    "Yes. I can add a CMS or admin dashboard so you manage content yourself.",
  ],
];

export default function Faq() {
  return (
    <section id="faq">
      <div className="w">
        <h2 className="rv">
          Frequently Asked <span className="gt">Questions</span>
        </h2>
        <p className="sub">&nbsp;</p>
        {FAQS.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
