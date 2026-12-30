const words = [
  "Live music",
  "Workshops",
  "Networking",
  "Startups",
  "Hackathons",
  "Art",
  "Community",
  "Experiences",
];

export function InterestMarquee() {
  return (
    <div className="interest-marquee" aria-label={words.join(", ")}>
      <div aria-hidden="true">
        {[0, 1].map((copy) => (
          <div key={copy}>
            {words.map((word) => (
              <span key={word}>
                {word}
                <b>✳</b>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
