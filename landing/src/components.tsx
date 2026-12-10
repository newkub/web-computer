import { For } from "solid-js";
import {
  DOWNLOAD_URL,
  FEATURES,
  POWER_CHIPS,
  POWER_STACK,
  REPO_URL,
  RELEASES_URL,
  STACK,
  STEPS,
} from "./data";

export function Nav() {
  return (
    <nav>
      <div class="wrap">
        <a class="logo" href="/">my<span>-</span>computer</a>
        <div class="nav-links">
          <a href="#features">Features</a>
          <a href="#power">PowerToys-style</a>
          <a href="#get">Get it</a>
          <a class="btn" href={DOWNLOAD_URL}>Download</a>
        </div>
      </div>
    </nav>
  );
}

export function Hero() {
  return (
    <header class="hero">
      <div class="wrap">
        <span class="badge"><i />Local-first · open source · Windows</span>
        <h1>
          Your machine,
          <br />
          <span class="grad">in the browser.</span>
        </h1>
        <p class="sub">
          A self-hosted control center that runs on your own computer. Monitor system
          stats, manage processes, files, clipboard, power and more — served from{" "}
          <code>localhost</code>, with an optional native tray app. No cloud, no account.
        </p>
        <div class="ctas">
          <a class="btn" href={DOWNLOAD_URL}>⬇ Download for Windows</a>
          <a class="btn btn-ghost" href={REPO_URL}>View on GitHub</a>
        </div>
        <div class="stack">
          <For each={STACK}>{(s) => <span>{s}</span>}</For>
        </div>
      </div>
    </header>
  );
}

export function FeatureGrid() {
  return (
    <section id="features">
      <div class="wrap">
        <div class="sec-head">
          <h2>Everything your machine can tell you</h2>
          <p>
            One dashboard, served by a tiny local server. Every tab is a real view into
            your system — read live, act when you choose.
          </p>
        </div>
        <div class="grid">
          <For each={FEATURES}>
            {(f) => (
              <div class="card">
                <div class="icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            )}
          </For>
        </div>
      </div>
    </section>
  );
}

export function PowerStrip() {
  return (
    <section id="power">
      <div class="wrap">
        <div class="sec-head">
          <h2>PowerToys-style utilities, built in</h2>
          <p>The everyday utilities you install a suite for — already in the sidebar.</p>
        </div>
        <div class="strip">
          <For each={POWER_CHIPS}>{(c) => <span class="chip">{c}</span>}</For>
        </div>
        <div class="stack">
          <For each={POWER_STACK}>{(s) => <span>{s}</span>}</For>
        </div>
      </div>
    </section>
  );
}

export function Steps() {
  return (
    <section id="get">
      <div class="wrap">
        <div class="sec-head">
          <h2>Get started in under a minute</h2>
          <p>One download. The app starts its own server and lives in your system tray.</p>
        </div>
        <div class="steps">
          <For each={STEPS}>
            {(s) => (
              <div class="step">
                <div class="n">{s.n}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            )}
          </For>
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section class="final">
      <div class="wrap">
        <h2>
          It's your machine.
          <br />
          It should feel like it.
        </h2>
        <p>
          Local-first means your data never leaves the box. Open source means you can
          read every line — or change it.
        </p>
        <div class="ctas">
          <a class="btn" href={DOWNLOAD_URL}>⬇ Download my-computer</a>
          <a class="btn btn-ghost" href={REPO_URL}>Star on GitHub</a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer>
      <div class="wrap">
        <span>my-computer — MIT licensed, runs entirely on your machine.</span>
        <span>
          <a href={REPO_URL}>GitHub</a> · <a href={RELEASES_URL}>Releases</a>
        </span>
      </div>
    </footer>
  );
}

export function LandingPage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <FeatureGrid />
        <PowerStrip />
        <Steps />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
