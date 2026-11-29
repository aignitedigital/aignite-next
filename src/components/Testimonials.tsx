export default function Testimonials() {
  return (
    <section>
      <div className="w">
        <h2 className="rv">
          Client <span className="gt">Testimonials</span>
        </h2>
        <p className="sub">
          <span className="tag demo">PLACEHOLDER</span> Add real, approved reviews here.
        </p>
        <div className="grid">
          {[0, 1].map((i) => (
            <div className="card" key={i}>
              <p>“Placeholder testimonial text. Replace with a real client review.”</p>
              <p>
                <b>Client Name, Company</b>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
