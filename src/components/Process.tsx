const STEPS: [string, string][] = [
  ["Discover", "Goals, audience and scope."],
  ["Design", "Wireframes and visual direction."],
  ["Develop", "Build, test and optimize."],
  ["Launch & support", "Deploy, train and maintain."],
];

export default function Process() {
  return (
    <section id="process">
      <div className="w">
        <h2 className="rv">
          My Working <span className="gt">Process</span>
        </h2>
        <p className="sub">&nbsp;</p>
        <div className="grid steps">
          {STEPS.map(([title, text]) => (
            <div className="card" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
