// Hero ledger: what I built, measured. Each entry strikes out the old number
// and rolls the new one in on odometer wheels. The active row's progress bar is
// a CSS animation; when it ends, the next entry plays.

type Impact = {
  project: string;
  logo?: string;
  href?: string; // the project's site: the kicker links to it
  tryIt?: boolean; // while this entry plays, the hero's primary button becomes "Try <project>"
  buttonLogo?: string; // a version of the logo that reads on the inverted primary button
  old?: string; // struck through
  value: string; // rolls in
  line: string;
};

const impacts: Impact[] = [
  {
    project: "Vennbee",
    logo: "./vennbee.png",
    href: "https://vennbee.com",
    tryIt: true,
    value: "160+",
    line: "sign-ups in a single day for the social app I co-founded. I own its backend, including Google-style search across nested communities.",
  },
  {
    project: "Cortadis",
    logo: "./cortadis.svg",
    href: "https://cortadis.com",
    tryIt: true,
    buttonLogo: "./cortadis-on-button.svg",
    old: "copy & paste",
    value: "1 room",
    line: "for Claude Code, Cursor and Codex agents and the people they work with, instead of copying messages between them. Identity, memory, tasks and email on an event-sourced Rust platform I'm building.",
  },
  {
    project: "School voting system",
    old: "4 days",
    value: "5 min",
    line: "to count a school election. 1,000+ students voted in one day on 30 lab computers, replacing 15 years of paper ballots.",
  },
  {
    project: "TwoBrains",
    old: "139,248",
    value: "316",
    line: "neurons a real fly brain needs to escape a threat. I ran the whole connectome in a browser tab, then deleted the rest.",
  },
  {
    project: "Discord MusicBot",
    value: "3.2K",
    line: "GitHub stars on the open-source bot I contributed to in 10th grade.",
  },
  {
    project: "UC Wide",
    value: "200,000+",
    line: "incoming and transfer students on UC Wide, the University of California system tool I tested before launch.",
  },
  {
    project: "Camus",
    old: "JVM + ZooKeeper",
    value: "1 binary",
    line: "for a Kafka-compatible broker in Rust, its log in Cloudflare R2. I made its R2 cost measurable (2 merged PRs) and wrote RFCs on scaling and quotas.",
  },
];

/** Digits become wheels that roll from 0; everything else is set as plain text. */
function setValue(el: HTMLElement, text: string, reduced: boolean) {
  el.innerHTML = [...text]
    .map((ch) =>
      /\d/.test(ch)
        ? `<span class="dg"><span class="dg-reel">${"0123456789"
            .split("")
            .map((d) => `<span>${d}</span>`)
            .join("")}</span></span>`
        : `<span class="ch">${ch === " " ? "&nbsp;" : ch}</span>`,
    )
    .join("");
  const reels = [...el.querySelectorAll<HTMLElement>(".dg-reel")];
  const digits = [...text].filter((c) => /\d/.test(c)).map(Number);
  const roll = () =>
    reels.forEach((r, i) => {
      // Each wheel takes a little longer than the one before, like a real odometer.
      r.style.transitionDuration = reduced ? "0ms" : `${720 + i * 110}ms`;
      r.style.transform = `translateY(${-digits[i] * 10}%)`;
      // Narrow the window to the digit it lands on, so a "1" doesn't sit in a "0"-wide slot.
      const target = r.children[digits[i]] as HTMLElement;
      (r.parentElement as HTMLElement).style.width = `${target.getBoundingClientRect().width}px`;
    });
  if (reduced) roll();
  else requestAnimationFrame(() => requestAnimationFrame(roll));
}

export function mountImpact(root: HTMLElement, reduced: boolean) {
  const stage = root.querySelector<HTMLElement>("[data-stage]")!;
  const kicker = root.querySelector<HTMLElement>("[data-kicker]")!;
  const oldEl = root.querySelector<HTMLElement>("[data-old]")!;
  const newEl = root.querySelector<HTMLElement>("[data-new]")!;
  const lineEl = root.querySelector<HTMLElement>("[data-line]")!;
  const live = root.querySelector<HTMLElement>("[data-live]")!;
  const index = root.querySelector<HTMLOListElement>("[data-index]")!;
  // The hero's primary button follows the ledger: "Try Cortadis" while Cortadis plays, Vennbee otherwise.
  const tryBtn = document.querySelector<HTMLAnchorElement>("[data-try]");
  const tryLogo = tryBtn?.querySelector<HTMLImageElement>("[data-try-logo]");
  const tryLabel = tryBtn?.querySelector<HTMLElement>("[data-try-label]");
  const fallback = impacts.find((m) => m.tryIt)!;

  index.innerHTML = impacts
    .map(
      (m, i) => `<li>
        <button type="button" data-i="${i}">
          <span class="ix-n mono">${String(i + 1).padStart(2, "0")}</span>
          <span class="ix-name">${m.logo ? `<img class="vlogo" src="${m.logo}" alt="" width="16" height="16" />` : ""}${m.project}</span>
          <span class="ix-val mono">${m.value}</span>
          <span class="ix-bar" aria-hidden="true"><i></i></span>
        </button>
      </li>`,
    )
    .join("");
  const rows = [...index.querySelectorAll<HTMLButtonElement>("button")];

  let current = -1;
  const show = (i: number) => {
    current = i;
    const m = impacts[i];
    rows.forEach((r, k) => {
      r.toggleAttribute("data-active", k === i);
      r.setAttribute("aria-current", k === i ? "true" : "false");
      // Restart the progress bar on the active row.
      const bar = r.querySelector<HTMLElement>(".ix-bar i")!;
      bar.classList.remove("run");
      if (k === i) {
        void bar.offsetWidth;
        bar.classList.add("run");
      }
    });

    stage.classList.remove("in");
    void stage.offsetWidth;
    const mark = `${m.logo ? `<img class="vlogo" src="${m.logo}" alt="" width="14" height="14" />` : ""}${m.project}`;
    kicker.innerHTML = m.href ? `<a class="vlink" href="${m.href}" rel="noopener">${mark}</a>` : mark;
    const cta = m.tryIt ? m : fallback;
    if (tryBtn && tryLogo && tryLabel && tryBtn.dataset.project !== cta.project) {
      tryBtn.dataset.project = cta.project;
      tryBtn.href = cta.href!;
      tryLogo.src = cta.buttonLogo ?? cta.logo!;
      tryLabel.textContent = `Try ${cta.project}`;
    }
    oldEl.querySelector("span")!.textContent = m.old ?? "";
    oldEl.toggleAttribute("hidden", !m.old);
    setValue(newEl, m.value, reduced);
    lineEl.textContent = m.line;
    stage.classList.add("in");
    live.textContent = `${m.project}: ${m.old ? `from ${m.old} to ` : ""}${m.value} ${m.line}`;
  };

  index.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (b) show(Number(b.dataset.i));
  });
  // When the active bar fills, move on.
  index.addEventListener("animationend", (e) => {
    if ((e.target as HTMLElement).classList.contains("run")) show((current + 1) % impacts.length);
  });
  // Off screen or in a background tab, the bar (and so the ledger) waits.
  // Track both conditions; either one alone used to overwrite the other.
  let onScreen = true;
  const sync = () => root.toggleAttribute("data-paused", !onScreen || document.hidden);
  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    sync();
  }).observe(root);
  document.addEventListener("visibilitychange", sync);

  // Wait for Pollen before measuring digit widths, or the wheels size to the fallback font.
  const fontsReady = document.fonts?.ready ?? Promise.resolve();
  void fontsReady.then(() => window.setTimeout(() => show(0), reduced ? 0 : 300));
}
