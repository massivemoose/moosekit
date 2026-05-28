<script>
  import "@massivemoose/design/css";
  import "@massivemoose/design/components";
</script>

<main class="mm-site">
  <header class="mm-header mm-wide">
    <a class="mm-brand" href="/">
      <span class="mm-mark">mm</span>
      <span>massive moose</span>
    </a>
    <nav class="mm-nav" aria-label="Primary">
      <a href="/writing">writing</a>
      <a href="/projects">projects</a>
      <a href="/notes">notes</a>
    </nav>
  </header>

  <section class="mm-hero mm-wide">
    <div>
      <p class="mm-kicker">svelte usage</p>
      <h1>Static markup stays the center.</h1>
      <p class="mm-lede">
        Framework apps can import Moosekit without adopting framework-specific
        components.
      </p>
      <div class="mm-actions">
        <a class="mm-button" data-variant="primary" href="/projects">View projects</a>
        <mm-copy text="npm install @massivemoose/design"></mm-copy>
      </div>
    </div>
  </section>
</main>
