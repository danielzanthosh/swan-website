(() => {
  "use strict";

  const owner = "danielzanthosh";
  const repo = "Swan";
  const apiBase = `https://api.github.com/repos/${owner}/${repo}`;
  const rawBase = `https://raw.githubusercontent.com/${owner}/${repo}/main/tools/installer`;
  const knownLatest = {
    tag_name: "v0.1.0",
    html_url: `https://github.com/${owner}/${repo}/releases/tag/v0.1.0`,
    published_at: "2026-12-13T11:38:55Z",
    name: "v0.1.0",
    body: "Swan’s first published pre-alpha release. Check GitHub for the full release notes and available downloads.",
    assets: []
  };

  const commandEl = document.querySelector("#install-command");
  const commandTitle = document.querySelector("#command-title");
  const commandDescription = document.querySelector("#command-description");
  const commandIcon = document.querySelector("#command-os-icon");
  const operationButtons = [...document.querySelectorAll("[data-operation]")];
  const osButtons = [...document.querySelectorAll("[data-os]")];
  const copyButton = document.querySelector("#copy-command");
  const copyFeedback = document.querySelector("#copy-feedback");

  const operations = { install: "install", update: "update", uninstall: "uninstall" };
  const platforms = {
    macos: { title: "macOS · zsh / bash", icon: "Mac", label: "macOS" },
    linux: { title: "Linux · bash / sh", icon: "Linux", label: "Linux" },
    windows: { title: "Windows · PowerShell", icon: "PS", label: "Windows" }
  };
  let selectedOperation = "install";
  let selectedOS = detectOS();

  function detectOS() {
    const platform = navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || "";
    if (/win/i.test(platform)) return "windows";
    if (/mac|iphone|ipad/i.test(platform)) return "macos";
    return "linux";
  }

  function commandFor(os, operation) {
    const file = operations[operation];
    if (os === "windows") return `irm https://raw.githubusercontent.com/${owner}/${repo}/main/tools/installer/${file}.ps1 | iex`;
    return `curl -fsSL ${rawBase}/${file}.sh | sh`;
  }

  function updateCommand() {
    const platform = platforms[selectedOS];
    commandEl.textContent = commandFor(selectedOS, selectedOperation);
    commandTitle.textContent = platform.title;
    commandIcon.textContent = platform.icon;
    commandDescription.textContent = selectedOS === detectOS()
      ? `Detected from your browser · Official Swan ${selectedOperation} script`
      : `For ${platform.label} · Official Swan ${selectedOperation} script`;
    copyButton.setAttribute("aria-label", `Copy ${selectedOperation} command for ${platform.label}`);
    copyFeedback.textContent = "";
  }

  function selectButton(buttons, selected, key) {
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset[key] === selected));
    }
  }

  operationButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedOperation = button.dataset.operation;
      selectButton(operationButtons, selectedOperation, "operation");
      updateCommand();
    });
  });

  osButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedOS = button.dataset.os;
      selectButton(osButtons, selectedOS, "os");
      updateCommand();
    });
  });
  selectButton(osButtons, selectedOS, "os");
  updateCommand();

  async function copyText(value) {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return;
    }
    const input = document.createElement("textarea");
    input.value = value;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.append(input);
    input.select();
    const copied = document.execCommand("copy");
    input.remove();
    if (!copied) throw new Error("Clipboard copy was not available");
  }

  copyButton.addEventListener("click", async () => {
    try {
      await copyText(commandEl.textContent);
      copyButton.querySelector("span").textContent = "Copied";
      copyFeedback.textContent = "Command copied to clipboard.";
    } catch {
      copyFeedback.textContent = "Copy is unavailable here. Select the command and copy it manually.";
    }
    window.setTimeout(() => { copyButton.querySelector("span").textContent = "Copy"; }, 1800);
  });

  function displayDate(isoDate) {
    if (!isoDate) return "Release date unavailable";
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return "Release date unavailable";
    return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "long", day: "numeric" }).format(date);
  }

  function cleanText(value, fallback, limit = 360) {
    if (typeof value !== "string") return fallback;
    const text = value.replace(/[`*_>#\[\]()]|https?:\/\/\S+/g, " ").replace(/\s+/g, " ").trim();
    return text ? text.slice(0, limit) : fallback;
  }

  function safeExternalLink(url, label, className) {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.className = className;
    const dot = document.createElement("span");
    dot.className = "download-dot";
    dot.setAttribute("aria-hidden", "true");
    link.append(dot, document.createTextNode(label));
    return link;
  }

  function platformName(assetName) {
    const name = assetName.toLowerCase();
    if (name.includes("windows")) return "Windows";
    if (name.includes("macos")) return "macOS";
    if (name.includes("linux")) return "Linux";
    return assetName;
  }

  function renderRelease(release) {
    if (!release || !release.tag_name) return;
    const tag = release.tag_name;
    document.querySelector("#hero-version").textContent = tag;
    document.querySelector("#release-tag").textContent = tag;
    document.querySelector("#release-date").textContent = displayDate(release.published_at);
    document.querySelector("#release-description").textContent = cleanText(
      release.body,
      "Swan’s latest published release. Visit GitHub for the full release notes and downloads."
    );
    const releaseLink = document.querySelector("#release-link");
    releaseLink.href = release.html_url || `https://github.com/${owner}/${repo}/releases/latest`;
    const downloadRoot = document.querySelector("#release-downloads");
    downloadRoot.replaceChildren();
    const assets = Array.isArray(release.assets) ? release.assets : [];
    if (!assets.length) {
      const note = document.createElement("span");
      note.textContent = "No binary downloads attached to this release";
      downloadRoot.append(note);
    } else {
      for (const asset of assets.slice(0, 6)) {
        if (!asset.browser_download_url || !asset.name) continue;
        downloadRoot.append(safeExternalLink(asset.browser_download_url, `${platformName(asset.name)} · ${asset.name}`, ""));
      }
      if (!downloadRoot.childElementCount) {
        const note = document.createElement("span");
        note.textContent = "View release downloads on GitHub";
        downloadRoot.append(note);
      }
    }
  }

  function renderReleaseHistory(releases) {
    const root = document.querySelector("#release-history");
    const items = Array.isArray(releases) ? releases.filter((release) => !release.draft && release.tag_name).slice(0, 4) : [];
    if (!items.length) return;
    root.replaceChildren();
    for (const release of items) {
      const link = document.createElement("a");
      link.href = release.html_url || `https://github.com/${owner}/${repo}/releases`;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.textContent = release.tag_name;
      root.append(link);
    }
  }

  async function loadReleases() {
    try {
      const response = await fetch(`${apiBase}/releases/latest`, { headers: { Accept: "application/vnd.github+json" }, cache: "no-store" });
      if (!response.ok) throw new Error("Latest release request failed");
      renderRelease(await response.json());
    } catch {
      renderRelease(knownLatest);
      document.querySelector("#release-date").textContent = "Latest published release";
      document.querySelector("#release-description").textContent = "Release details are temporarily unavailable. The GitHub releases page has the current notes and downloads.";
    }
    try {
      const response = await fetch(`${apiBase}/releases?per_page=4`, { headers: { Accept: "application/vnd.github+json" }, cache: "no-store" });
      if (response.ok) renderReleaseHistory(await response.json());
    } catch { /* The latest release remains available above. */ }
  }

  function renderContributors(contributors) {
    const root = document.querySelector("#contributors-list");
    if (!Array.isArray(contributors) || !contributors.length) {
      const note = document.createElement("span");
      note.className = "contributor-loading";
      note.textContent = "See Swan contributors on GitHub.";
      root.replaceChildren(note);
      return;
    }
    root.replaceChildren();
    for (const person of contributors.filter((item) => item.type !== "Bot").slice(0, 5)) {
      if (!person.login || !person.html_url) continue;
      const link = document.createElement("a");
      link.className = "contributor-link";
      link.href = person.html_url;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.textContent = `@${person.login}`;
      root.append(link);
    }
    if (!root.childElementCount) {
      const note = document.createElement("span");
      note.className = "contributor-loading";
      note.textContent = "See Swan contributors on GitHub.";
      root.append(note);
    }
  }

  async function loadContributors() {
    try {
      const response = await fetch(`${apiBase}/contributors?per_page=5`, { headers: { Accept: "application/vnd.github+json" }, cache: "no-store" });
      if (!response.ok) throw new Error("Contributor request failed");
      renderContributors(await response.json());
    } catch {
      renderContributors([]);
    }
  }

  loadReleases();
  loadContributors();

  const menuButton = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector("#mobile-menu");
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    mobileMenu.hidden = isOpen;
  });
  mobileMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    mobileMenu.hidden = true;
  }));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mobileMenu.hidden) {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      mobileMenu.hidden = true;
      menuButton.focus();
    }
  });
  document.querySelector("#current-year").textContent = String(new Date().getFullYear());
})();
