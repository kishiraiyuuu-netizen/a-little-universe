import { useEffect, useMemo, useRef, useState } from "react";
import {
  appreciations,
  capsuleMessages,
  loveLetter,
  starMessages,
  yearMessage,
} from "./data/content";

const starPositions = [
  [50, 9], [63, 15], [76, 19], [84, 31], [77, 41],
  [88, 52], [76, 62], [68, 73], [59, 83], [50, 91],
  [41, 83], [32, 73], [24, 62], [12, 52], [23, 41],
  [16, 31], [24, 19], [38, 15], [62, 42], [38, 42],
];

function usePageProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return progress;
}

function useReveal(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const nodes = document.querySelectorAll<HTMLElement>(".reveal");
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.12 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [active]);
}

function Starfield() {
  const stars = useMemo(
    () => Array.from({ length: 64 }, (_, i) => ({
      left: `${(i * 47 + 13) % 100}%`,
      top: `${(i * 73 + 7) % 100}%`,
      delay: `${(i % 9) * -0.7}s`,
      duration: `${3 + (i % 5)}s`,
      size: `${i % 11 === 0 ? 3 : i % 4 === 0 ? 2 : 1}px`,
    })),
    [],
  );
  return (
    <div className="starfield" aria-hidden="true">
      {stars.map((star, i) => (
        <i
          className="background-star"
          key={i}
          style={{ left: star.left, top: star.top, animationDelay: star.delay, animationDuration: star.duration, width: star.size, height: star.size }}
        />
      ))}
      <div className="nebula nebula-one" />
      <div className="nebula nebula-two" />
    </div>
  );
}

function SectionHeading({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return (
    <div className="section-heading reveal">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </div>
  );
}

function App() {
  const [entered, setEntered] = useState(false);
  const [welcomeVisible, setWelcomeVisible] = useState(false);
  const [activeCard, setActiveCard] = useState<number | null>(null);
  const [sequence, setSequence] = useState(0);
  const [letterOpen, setLetterOpen] = useState(false);
  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [discovered, setDiscovered] = useState<Set<number>>(() => new Set());
  const [secretTaps, setSecretTaps] = useState(0);
  const [secretOpen, setSecretOpen] = useState(false);
  const [capsuleCount, setCapsuleCount] = useState(0);
  const [endingRevealed, setEndingRevealed] = useState(false);
  const [cursor, setCursor] = useState({ x: -40, y: -40 });
  const cursorRef = useRef<HTMLDivElement>(null);
  const progress = usePageProgress();
  useReveal(entered);

  const finishedGalaxy = discovered.size === starMessages.length;
  const modalMessage = selectedStar === null ? null : starMessages[selectedStar];

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse") setCursor({ x: event.clientX, y: event.clientY });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    if (!entered) return;
    const timer = window.setTimeout(() => setWelcomeVisible(false), 3500);
    return () => window.clearTimeout(timer);
  }, [entered]);

  useEffect(() => {
    if (!modalMessage && !secretOpen && activeCard === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedStar(null);
        setSecretOpen(false);
        setActiveCard(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalMessage, secretOpen, activeCard]);

  const discoverStar = (index: number) => {
    setDiscovered((previous) => new Set(previous).add(index));
    setSelectedStar(index);
  };

  const startExperience = () => {
    setEntered(true);
    setWelcomeVisible(true);
    window.setTimeout(() => document.getElementById("intro")?.scrollIntoView({ behavior: "smooth" }), 300);
  };

  const restart = () => {
    setEntered(false);
    setWelcomeVisible(false);
    setActiveCard(null);
    setSequence(0);
    setLetterOpen(false);
    setSelectedStar(null);
    setDiscovered(new Set());
    setSecretTaps(0);
    setSecretOpen(false);
    setCapsuleCount(0);
    setEndingRevealed(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <Starfield />
      <div ref={cursorRef} className="cursor-glow" style={{ transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)` }} aria-hidden="true" />
      <div className="reading-progress" style={{ transform: `scaleX(${progress / 100})` }} aria-hidden="true" />

      {!entered && (
        <div className="opening-screen">
          <div className="opening-orbit" aria-hidden="true"><span /><span /><span /></div>
          <span className="eyebrow">A LITTLE SOMETHING FOR YOU</span>
          <h1>hey, cha.</h1>
          <p className="opening-lead">I made something for you.</p>
          <p className="opening-copy">Something small compared to everything I wish I could give you, but something I hope reminds you how much you mean to me.</p>
          <button className="button button-primary opening-button" onClick={startExperience}>Come in, Cha. This is yours. <span aria-hidden="true">♡</span></button>
          <span className="opening-footnote">a little universe, made with love</span>
        </div>
      )}

      {entered && (
        <>
          <header className="topbar">
            <a className="wordmark" href="#intro" aria-label="A Little Universe Called You, go to beginning">✦ <span>for Cha</span></a>
            <nav aria-label="Main navigation">
              <a href="#notes">Little reminders</a>
              <a href="#letter">The letter</a>
              <a href="#galaxy">Your galaxy</a>
              <a href="#ending">The ending</a>
            </nav>
            <a className="topbar-cta" href="#galaxy">Explore <span aria-hidden="true">↗</span></a>
          </header>
          {welcomeVisible && <div className="welcome-toast" role="status">Welcome to your little universe, Cha.</div>}

          <main>
            <section id="intro" className="hero-section section-shell">
              <div className="hero-copy reveal">
                <span className="eyebrow">A LITTLE UNIVERSE CALLED YOU</span>
                <h1>Out of all the people I could've met, <em>I'm really glad I met you, Cha.</em></h1>
                <p>Isn't it amazing how an ordinary year can become so much more meaningful because of the people we meet along the way? And somehow, I'm ending this year with you being one of the people I'm most grateful for.</p>
                <p>I don't know if I've told you enough, but I'm genuinely happy that you're part of my life. I'm glad our paths crossed, glad I got to know you, and especially glad that I get to spend these remaining moments of the year with you.</p>
                <a className="text-link" href="#notes">There's more to discover <span aria-hidden="true">↓</span></a>
              </div>
              <div className="hero-art reveal" aria-label="A glowing celestial orbit">
                <div className="orbit orbit-outer"><span className="orbit-dot" /></div>
                <div className="orbit orbit-inner"><span className="orbit-moon" /></div>
                <div className="hero-moon"><span>✦</span></div>
                <span className="art-label label-one">somehow, we crossed paths</span>
                <span className="art-label label-two">and I'm glad we did</span>
                <svg className="hero-constellation" viewBox="0 0 220 140" aria-hidden="true">
                  <path d="M12 102 54 74 87 90 125 39 166 62 205 18" />
                  <g><circle cx="12" cy="102" r="2"/><circle cx="54" cy="74" r="2"/><circle cx="87" cy="90" r="2"/><circle cx="125" cy="39" r="2"/><circle cx="166" cy="62" r="2"/><circle cx="205" cy="18" r="2"/></g>
                </svg>
              </div>
              <a className="scroll-cue" href="#notes"><span />keep wandering</a>
            </section>

            <section id="notes" className="section-shell section-pad">
              <SectionHeading eyebrow="01 — THINGS I WANT YOU TO KNOW" title="Little reminders, just for you." copy="Some things deserve to be said more than once. Open whichever one finds you." />
              <div className="appreciation-grid">
                {appreciations.map((item, index) => (
                  <button
                    className={`appreciation-card ${activeCard === index ? "is-open" : ""}`}
                    key={item.title}
                    onClick={() => setActiveCard(activeCard === index ? null : index)}
                    aria-expanded={activeCard === index}
                  >
                    <span className="card-index">0{index + 1} <span aria-hidden="true">✦</span></span>
                    <span className="card-title">{item.title}</span>
                    <span className="card-message">{activeCard === index ? item.message : "A little note is tucked in here. Tap to open."}</span>
                    <span className="card-open-label">{activeCard === index ? "close note −" : "open note +"}</span>
                  </button>
                ))}
              </div>
            </section>

            <section id="wonder" className="wonder-section section-pad">
              <div className="wonder-stars" aria-hidden="true">✦　·　✧　　　·　✦　　　　✧</div>
              <SectionHeading eyebrow="02 — IF YOU EVER WONDER..." title="There are things I hope you never have to wonder about." />
              <div className="wonder-stage" aria-live="polite">
                <p className="wonder-prompt">{[
                  "If you ever wonder whether I appreciate you...",
                  "If you ever wonder whether your presence makes a difference...",
                  "If you ever wonder whether I'm grateful that I met you...",
                  "And if you ever wonder how much you mean to me...",
                ][sequence]}</p>
                <p className="wonder-answer">{["I do.", "It does.", "More than words can explain.", "Just know that you're someone I never want to take for granted."][sequence]}</p>
              </div>
              <button className="button button-quiet" onClick={() => setSequence((sequence + 1) % 4)}>{sequence === 3 ? "Read them again" : "A little more" } <span aria-hidden="true">→</span></button>
            </section>

            <section id="letter" className="section-shell letter-section section-pad">
              <SectionHeading eyebrow="03 — SOMETHING FROM ME TO YOU" title="A letter, with all my love." copy="No rush. Open it whenever it feels right." />
              <div className={`letter-scene ${letterOpen ? "letter-open" : ""}`}>
                <div className="envelope">
                  <div className="envelope-back" />
                  <article className="letter-paper" aria-hidden={!letterOpen}>
                    <div className="letter-content">
                      {loveLetter.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                    </div>
                  </article>
                  <div className="envelope-flap" />
                  <div className="envelope-front" />
                  <button className="seal" onClick={() => setLetterOpen(!letterOpen)} aria-label={letterOpen ? "Close the letter" : "Open the letter"}>
                    {letterOpen ? "×" : "♡"}
                  </button>
                </div>
                <button className="letter-toggle" onClick={() => setLetterOpen(!letterOpen)}>{letterOpen ? "Fold this letter away" : "Open your letter"} <span aria-hidden="true">{letterOpen ? "↑" : "↓"}</span></button>
              </div>
            </section>

            <section id="galaxy" className="galaxy-section section-pad">
              <SectionHeading
                eyebrow="04 — A GALAXY, JUST FOR YOU"
                title="You, in a thousand little ways."
                copy="There's so much about you that I appreciate. I don't think one letter could ever contain all of it. So, I made you a little galaxy. Every star holds a little reminder."
              />
              <p className="galaxy-instruction">Tap a star and discover something.</p>
              <p className="discovery-count" aria-live="polite">Stars discovered: <strong>{discovered.size} / 20</strong></p>
              <div className={`galaxy-map ${finishedGalaxy ? "galaxy-complete" : ""}`}>
                <div className="galaxy-glow" aria-hidden="true" />
                <svg className="heart-constellation" viewBox="0 0 100 100" aria-hidden="true">
                  {starPositions.slice(0, 17).map(([x, y], i) => {
                    const [nextX, nextY] = starPositions[i + 1];
                    return <line key={`line-${i}`} x1={x} y1={y} x2={nextX} y2={nextY} />;
                  })}
                  <path d="M50 14 C41 6 24 11 22 27 C20 42 39 58 50 69 C61 58 80 42 78 27 C76 11 59 6 50 14Z" />
                  <path d="M50 14 38 42 62 42 50 69" />
                </svg>
                {starPositions.map(([x, y], index) => (
                  <button
                    key={index}
                    className={`galaxy-star star-size-${index % 4} ${discovered.has(index) ? "discovered" : ""}`}
                    style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(index % 6) * -0.4}s` }}
                    onClick={() => discoverStar(index)}
                    aria-label={`Discover star ${String(index + 1).padStart(2, "0")}: ${starMessages[index].title}${discovered.has(index) ? ", already discovered" : ""}`}
                  ><span aria-hidden="true">✦</span></button>
                ))}
                <button
                  className={`secret-star ${secretTaps ? "secret-star-found" : ""}`}
                  style={{ left: "93%", top: "11%" }}
                  onClick={() => {
                    const count = secretTaps + 1;
                    setSecretTaps(count);
                    if (count >= 3) {
                      setSecretOpen(true);
                      setSecretTaps(0);
                    }
                  }}
                  aria-label="A quiet little star"
                >·</button>
                {finishedGalaxy && <div className="constellation-reveal" aria-live="polite">
                  <span className="eyebrow">YOU FOUND ALL 20 LITTLE REMINDERS</span>
                  <h3>And still so much more to say.</h3>
                  <p>20 little stars. 20 little reminders. And still so much more to say.</p>
                  <p>Cha, if I could turn every reason I appreciate you into a star, I think we'd need a much bigger universe.</p>
                  <p>And even then, I don't think it would be enough.</p>
                  <p>Thank you for being one of the people who made this year more meaningful to me.<br />Thank you for letting me know you.<br />Thank you for being you.</p>
                  <span className="signature">— Jian ♡</span>
                  <a className="button button-primary" href="#year">One last thing... <span aria-hidden="true">↓</span></a>
                </div>}
              </div>
            </section>

            <section id="year" className="year-section section-pad">
              <div className="year-content">
                <SectionHeading eyebrow="05 — ENDING THIS YEAR WITH YOU" title="One thing I'm especially grateful for..." />
                <p className="year-reveal">I'm getting to end this year with you, Cha.</p>
                <div className="calendar" aria-label="A calendar turning from December to January">
                  <div className="calendar-month"><span>DECEMBER</span><span className="calendar-year">this year</span><b>31</b></div>
                  <span className="calendar-arrow" aria-hidden="true">→</span>
                  <div className="calendar-month calendar-next"><span>JANUARY</span><span className="calendar-year">a new page</span><b>01</b></div>
                </div>
                <div className="year-message">{yearMessage.split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
                <p className="year-finale">One of my favorite parts of this year? <em>Getting to know you.</em></p>
              </div>
            </section>

            <section id="capsule" className="section-shell section-pad capsule-section">
              <SectionHeading eyebrow="06 — OUR LITTLE TIME CAPSULE" title="There's something waiting inside." copy="A small box for the moments we can treasure, and the ones still ahead." />
              <button className={`memory-box ${capsuleCount > 0 ? "box-open" : ""}`} onClick={() => setCapsuleCount((count) => (count >= capsuleMessages.length ? 0 : count + 1))} aria-label="Open the time capsule and reveal a memory">
                <span className="box-lid" /><span className="box-star">✦</span><span className="box-hint">{capsuleCount === 0 ? "open the box" : capsuleCount === capsuleMessages.length ? "close the box" : "one more little note"}</span>
              </button>
              <div className="capsule-notes" aria-live="polite">
                {capsuleMessages.slice(0, capsuleCount).map((message, index) => <p key={message} className="capsule-note"><span>0{index + 1}</span>{message}</p>)}
              </div>
            </section>

            <section id="promise" className="promise-section section-pad">
              <SectionHeading eyebrow="07 — A PROMISE I WANT TO KEEP" title="Not perfect days. Just a sincere intention." copy="I can't promise that every day will be perfect, but I can promise that I want to keep appreciating you, listening to you, respecting you, and making sure you never feel like your presence is something I take for granted." />
              <div className="promise-grid">
                {[
                  ["01", "Appreciation", "I'll never stop being grateful for you."],
                  ["02", "Understanding", "I'll always try to listen and understand."],
                  ["03", "Respect", "Your feelings will always matter."],
                  ["04", "Sincerity", "I'll do my best to let my actions speak."],
                ].map(([number, title, text]) => <div className="promise-item" key={title}><span className="promise-icon">{number}</span><h3>{title}</h3><p>{text}</p></div>)}
              </div>
            </section>

            <section id="ending" className="ending-section section-pad">
              <div className="ending-sky" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span><span>·</span><span>✧</span><span>✦</span><span>·</span></div>
              <div className="ending-content">
                <span className="eyebrow">AND BEFORE YOU GO...</span>
                <p>I hope this little universe made you feel even a fraction of how special you are to me.</p>
                <p>I made this because sometimes words alone don't feel enough.</p>
                <p>But if there's one thing I never want you to forget...</p>
                <h2>I LOVE YOU.</h2>
                <p>Thank you for being someone I get to love and appreciate.</p>
                {!endingRevealed ? (
                  <button className="button button-primary" onClick={() => setEndingRevealed(true)}>One last little surprise <span aria-hidden="true">✦</span></button>
                ) : (
                  <div className="final-reveal" aria-live="polite">
                    <svg viewBox="0 0 200 130" aria-hidden="true"><path d="M100 112 C81 94 32 64 37 37 C42 10 76 16 100 45 C124 16 158 10 163 37 C168 64 119 94 100 112Z" /><g><circle cx="37" cy="37" r="3"/><circle cx="58" cy="24" r="2"/><circle cx="78" cy="32" r="3"/><circle cx="100" cy="45" r="3"/><circle cx="122" cy="32" r="3"/><circle cx="142" cy="24" r="2"/><circle cx="163" cy="37" r="3"/><circle cx="150" cy="63" r="2"/><circle cx="128" cy="82" r="3"/><circle cx="100" cy="112" r="3"/><circle cx="72" cy="82" r="3"/><circle cx="50" cy="63" r="2"/></g></svg>
                    <p>Out of all the little things in this universe, I'm most grateful that I got to know you.</p>
                    <p>Thank you for being part of my year, Cha.</p>
                    <p>I'm really glad I get to finish this year with you.</p>
                    <p>I hope we get to make many more beautiful memories, one moment at a time.</p>
                    <p>Always remember how much you mean to me.</p>
                    <span className="signature">— Jian ♡</span>
                  </div>
                )}
                <button className="restart-button" onClick={restart}>Begin again <span aria-hidden="true">↺</span></button>
              </div>
            </section>
          </main>

          <footer className="site-footer"><span>made gently, for Cha</span><span>✦</span><span>a little universe called you</span></footer>

          <aside className="floating-tools" aria-label="Page tools">
            <div className="music-control">
              <button disabled aria-label="Music player unavailable">♫ <span>Music off</span></button>
              <label>Volume <input type="range" min="0" max="100" defaultValue="40" disabled aria-label="Music volume (disabled until a track is added)" /></label>
              <small>Add a licensed track to enable</small>
            </div>
            <a href="#intro" className="back-top" aria-label="Back to top">↑</a>
          </aside>
        </>
      )}

      {(modalMessage || secretOpen) && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { setSelectedStar(null); setSecretOpen(false); } }}>
          <section className="message-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button className="modal-close" onClick={() => { setSelectedStar(null); setSecretOpen(false); }} aria-label="Close message">×</button>
            <span className="eyebrow">{secretOpen ? "A LITTLE SECRET, JUST FOR YOU" : `STAR ${String((selectedStar ?? 0) + 1).padStart(2, "0")}`}</span>
            {secretOpen ? <>
              <h2 id="modal-title">Psst... you found something I almost wanted to keep secret.</h2>
              <p>I could fill this entire website with messages about how much I appreciate you, and I still don't think I'd run out of things to say.</p>
              <p>But here's one more reminder:</p>
              <p>I'm really lucky to have you in my life.</p>
              <p>I love you. Always remember that.</p>
              <span className="signature">— Jian ♡</span>
            </> : modalMessage && <>
              <h2 id="modal-title">{modalMessage.title}</h2>
              <p>{modalMessage.message}</p>
              <span className="modal-footnote">{discovered.size} of 20 little reminders found</span>
            </>}
          </section>
        </div>
      )}
    </>
  );
}

export default App;
