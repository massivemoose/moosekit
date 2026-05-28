import "@massivemoose/design/css";
import "@massivemoose/design/components";

export default function App() {
  return (
    <main className="mm-site">
      <header className="mm-header mm-wide">
        <a className="mm-brand" href="/">
          <span className="mm-mark">mm</span>
          <span>massive moose</span>
        </a>
        <nav className="mm-nav" aria-label="Primary">
          <a href="/writing">writing</a>
          <a href="/projects">projects</a>
          <a href="/notes">notes</a>
        </nav>
      </header>

      <section className="mm-hero mm-wide">
        <div>
          <p className="mm-kicker">react usage</p>
          <h1>Use classes, not a component library.</h1>
          <p className="mm-lede">
            Moosekit works as imported CSS and optional custom elements.
          </p>
          <div className="mm-actions">
            <a className="mm-button" data-variant="primary" href="/projects">View projects</a>
            <mm-copy text="npm install @massivemoose/design"></mm-copy>
          </div>
        </div>
      </section>
    </main>
  );
}
