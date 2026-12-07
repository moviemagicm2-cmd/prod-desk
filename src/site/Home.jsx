import { Link, Logo, useTheme } from './Shell.jsx';
import { Icon } from '../tool/ui.jsx';

// What the tool does, in the order a film is made.
const FEATURES = [
  ['edit', 'Write on the page', 'Click any line of the formatted script and type. Enter starts the next line, in the right place.'],
  ['script', 'Kannada and English together', 'Scene headings, names and dialogue are understood in both, even in the same script. Eleven Kannada fonts are built in.'],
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

// A corner of a script page, the way the tool shows it: two languages on one sheet.
function PagePeek() {
  return (
    <div className="lp-peek" aria-hidden="true">
      <div className="lp-sheet">
        <p className="pk-head"><span>12</span>INT. EDIT ROOM - NIGHT</p>
        <p className="pk-act">ARJUN (27) sits at his desk. ಅವನು ಸ್ಕ್ರೀನ್ ನೋಡುತ್ತಾನೆ. Rain taps on the window.</p>
        <p className="pk-name">ARJUN</p>
        <p className="pk-say pk-open">One more cut. ಇನ್ನೊಂದು ಸಲ ನೋಡೋಣ.</p>
        <p className="pk-name">ಮೀರಾ</p>
        <p className="pk-say">Deadline ನಾಳೆ ಬೆಳಿಗ್ಗೆ.</p>
      </div>
      <span className="lp-tag t1"><Icon name="edit" size={14} /> Click a line to change it</span>
      <span className="lp-tag t2"><Icon name="breakdown" size={14} /> Cast found: Arjun, ಮೀರಾ</span>
      <span className="lp-tag t3"><Icon name="schedule" size={14} /> Day 2 · 3 scenes · 1 5/8 pages</span>
    </div>
  );
}

export default function Home() {
  return (
    <div className="lp">
      <header className="lp-top">
        <Logo />
        <nav aria-label="On this page">
          <a href="#does">What it does</a>
          <a href="#flow">How a film moves through it</a>
        </nav>
        <ThemeButton />
        <Link to="/app" className="btn btn-accent btn-sm">Open Prod Desk</Link>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-hero-text">
            <p className="lp-kicker">Free · Works offline · No account</p>
            <h1>Write the film.<br /><em>Plan the shoot.</em></h1>
            <p className="lp-sub">Prod Desk carries a script from its first page to the call sheet: breakdown, shot list, schedule and daily sheets, in Kannada, English or both, on your own computer.</p>
            <div className="lp-actions">
              <Link to="/app" className="btn btn-accent btn-lg">Open Prod Desk</Link>
              <a href="#does" className="btn btn-lg">See what it does</a>
            </div>
            <p className="lp-note">Nothing you write is sent anywhere.</p>
          </div>
          <PagePeek />
        </section>

        <section id="does" className="lp-does">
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

        <section id="flow" className="lp-flow">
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

        <section className="lp-end">
          <h2>Bring your own script, or try the sample film.</h2>
          <p>Open a Word, PDF or text file from the File menu, or load the sample to see every screen filled in.</p>
          <Link to="/app" className="btn btn-accent btn-lg">Open Prod Desk</Link>
        </section>
      </main>

      <footer className="lp-foot">
        <Logo />
        <p>A free film production desk for independent filmmakers.</p>
      </footer>
    </div>
  );
}
