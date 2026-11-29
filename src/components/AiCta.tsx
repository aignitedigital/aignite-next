import Link from "next/link";

export default function AiCta() {
  return (
    <section id="ai">
      <div className="w">
        <div className="cta rv">
          <h2>
            Create Your Portfolio with <span className="gt">AI</span>
          </h2>
          <p className="sub">
            Enter your details, pick a template, let AI write your content, then save, download or
            publish your portfolio page. Create a free account to get started.
          </p>
          <Link className="btn p" href="/builder">
            Start Building
          </Link>
        </div>
      </div>
    </section>
  );
}
