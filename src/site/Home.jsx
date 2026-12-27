import { useLayoutEffect, useRef } from 'react';
import { Link, Logo, useTheme } from './Shell.jsx';
import { Icon } from '../tool/ui.jsx';

// What the tool does, in the order a film is made.
const FEATURES = [
  ['edit', 'Write on the page', 'Click any line of the formatted script and type. Enter starts the next line, in the right place.'],
  ['script', 'English and all 22 Indian languages', 'Hindi, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi, Urdu and the rest: scene headings, times of day and dialogue are understood, even mixed in one script. Fonts for every Indian script are built in.'],
  ['breakdown', 'A breakdown that fills itself', 'Cast, props, vehicles, animals and more are picked out of every scene. You correct what it missed.'],
  ['shots', 'Shot list per scene', 'Suggested shots with size, angle, lens and move. Change anything, then save it as a PDF.'],
  ['schedule', 'Stripboard schedule', 'Place scenes on shooting days and see pages per day. The day-out-of-days chart follows by itself.'],
  ['callsheet', 'Call sheets from the schedule', 'One sheet for each shooting day, already filled with scenes, cast and crew, ready to print.'],
  ['download', 'Real files in and out', 'Open Word, PDF, Final Draft, Fountain or plain text. Save the script back as Word, PDF or text.'],
  ['check', 'Yours alone', 'No account and no upload. Everything stays in this browser and in the files you save.'],
];

const FLOW = [
  ['Development', 'Script'],
  ['Pre-production', 'Shot list · Breakdown · Casting · Crew · Locations · Gear'],
  ['Scheduling', 'Schedule'],
  ['Shoot', 'Call sheet'],
];

function ThemeButton() {
  const [theme, toggle] = useTheme();
  return (
    <button className="lp-theme" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to the light look' : 'Switch to the dark look'} title={theme === 'dark' ? 'Light look' : 'Dark look'}>
      <Icon name="sun" size={18} />
    </button>
  );
}

function Arrow() {
  return <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 6h8" /><path d="M4.5 2.5 8 6l-3.5 3.5" /></svg>;
}

// The tool's window with a corner of a script page in it (two languages on one sheet), and what it picked out.
function PagePeek() {
  const side = [['script', 'Script'], ['shots', 'Shot list'], ['breakdown', 'Breakdown'], ['cast', 'Casting'], ['schedule', 'Schedule'], ['callsheet', 'Call sheet']];
  return (
    <div className="lp-peek" aria-hidden="true">
      <div className="lp-win">
        <div className="lp-win-bar"><i /><i /><i /><span>Prod Desk · Script</span></div>
        <div className="lp-win-body">
          <div className="lp-win-side">
            {side.map(([icon, label], n) => <span key={icon} className={n === 0 ? 'on' : undefined}><Icon name={icon} size={15} /> {label}</span>)}
          </div>
          <div className="lp-sheet">
            <p className="pk-head"><span>12</span>INT. EDIT ROOM - NIGHT</p>
            <p className="pk-act">ARJUN (27) sits at his desk. ಅವನು ಸ್ಕ್ರೀನ್ ನೋಡುತ್ತಾನೆ. Rain taps on the window.</p>
            <p className="pk-name">ARJUN</p>
            <p className="pk-say pk-open">One more cut. ಇನ್ನೊಂದು ಸಲ ನೋಡೋಣ.</p>
            <p className="pk-name">ಮೀರಾ</p>
            <p className="pk-say">Deadline ನಾಳೆ ಬೆಳಿಗ್ಗೆ.</p>
          </div>
        </div>
      </div>
      <div className="lp-card">
        <div className="lp-card-top">Scene 12 <span className="lp-chip">Ready</span></div>
        <ul>
          <li><i><Icon name="check" size={12} /></i><span><b>Cast found:</b> Arjun, ಮೀರಾ</span></li>
          <li><i><Icon name="check" size={12} /></i><span><b>Interior,</b> night</span></li>
          <li><i><Icon name="check" size={12} /></i><span><b>Day 2</b> · 3 scenes · 1 5/8 pages</span></li>
        </ul>
      </div>
    </div>
  );
}

// Each section glides in the first time it is reached. Without the needed browser feature everything simply shows.
function useReveal(ref) {
  useLayoutEffect(() => {
    const page = ref.current;
    if (!('IntersectionObserver' in window)) return undefined;
    page.classList.add('rv');
    const timers = [];
    const io = new IntersectionObserver((seen) => seen.forEach((s) => {
      if (!s.isIntersecting) return;
      s.target.classList.add('is-in');
      timers.push(setTimeout(() => s.target.classList.add('is-done'), 1300)); // hover should not wait its turn
      io.unobserve(s.target);
    }), { threshold: 0.12 });
    page.querySelectorAll('.lp-reveal').forEach((el) => io.observe(el));
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, [ref]);
}

export default function Home() {
  const page = useRef(null);
  useReveal(page);
  return (
    <div className="lp" ref={page}>
      <header className="lp-top">
        <div className="lp-top-in">
          <Logo />
          <nav aria-label="On this page">
            <a href="#does">What it does</a>
            <a href="#flow">How a film moves through it</a>
          </nav>
          <div className="lp-top-end">
            <ThemeButton />
            <Link to="/app" className="btn btn-accent">Open Prod Desk</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-hero-text">
            <p className="lp-kicker">Free · Works offline · No account</p>
            <h1>Write the film.<br /><em>Plan the shoot.</em></h1>
            <p className="lp-sub">Prod Desk carries a script from its first page to the call sheet: breakdown, shot list, schedule and daily sheets, in English or any Indian language, on your own computer.</p>
            <div className="lp-actions">
              <Link to="/app" className="btn btn-accent btn-lg">Open Prod Desk <Arrow /></Link>
              <a href="#does" className="btn btn-lg">See what it does</a>
            </div>
            <p className="lp-note">Nothing you write is sent anywhere.</p>
          </div>
          <PagePeek />
        </section>

        <section id="does" className="lp-does lp-reveal">
          <h2>Everything between the script and the shoot</h2>
          <div className="lp-cards">
            {FEATURES.map(([icon, title, text]) => (
              <article key={title}>
                <span className="lp-ico"><Icon name={icon} size={20} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="flow" className="lp-flow lp-reveal">
          <h2>It follows the way a film is made</h2>
          <p className="lp-flow-lead">The tabs at the bottom of the tool run in this order, so the next step is always the next tab.</p>
          <ol>
            {FLOW.map(([phase, screens], n) => (
              <li key={phase}>
                <b>{n + 1}</b>
                <h3>{phase}</h3>
                <p>{screens}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="lp-end lp-reveal">
          <h2>Bring your own script, or try the sample film.</h2>
          <p>Open a Word, PDF or text file from the File menu, or load the sample to see every screen filled in.</p>
          <Link to="/app" className="btn btn-accent btn-lg">Open Prod Desk <Arrow /></Link>
        </section>
      </main>

      <footer className="lp-foot">
        <Logo />
        <p>A free film production desk for independent filmmakers.</p>
      </footer>
    </div>
  );
}
