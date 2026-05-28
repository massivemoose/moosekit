/* mm-copy.ts */
class MMCopy extends HTMLElement {
  connectedCallback() {
    this.ensureButton();
    this.button.addEventListener("click", this);
  }

  disconnectedCallback() {
    if (this.button) {
      this.button.removeEventListener("click", this);
    }
    this.clearTimer();
  }

  static get observedAttributes() {
    return ["label", "copied-label"];
  }

  attributeChangedCallback() {
    if (this.button && this.state !== "copied") {
      this.button.textContent = this.label;
    }
  }

  handleEvent(event) {
    if (event.type === "click") {
      this.copy();
    }
  }

  get label() {
    return this.getAttribute("label") || "Copy";
  }

  get copiedLabel() {
    return this.getAttribute("copied-label") || "Copied";
  }

  get copyText() {
    return this.getAttribute("text") || this.textContent.trim();
  }

  ensureButton() {
    const existing = this.querySelector("button");
    this.button = existing || document.createElement("button");
    this.button.type = "button";
    this.button.textContent = this.label;

    if (!existing) {
      this.textContent = "";
      this.append(this.button);
    }
  }

  async copy() {
    const text = this.copyText;

    try {
      await writeClipboard(text);
      this.setState("copied");
      this.dispatchEvent(new CustomEvent("mm-copy", {
        bubbles: true,
        detail: { text },
      }));
    } catch (error) {
      this.setState("error");
      this.dispatchEvent(new CustomEvent("mm-copy-error", {
        bubbles: true,
        detail: { text, error },
      }));
    }
  }

  setState(state) {
    this.clearTimer();
    this.state = state;
    this.dataset.state = state;

    if (state === "copied") {
      this.button.dataset.copied = "true";
      this.button.textContent = this.copiedLabel;
      this.timer = window.setTimeout(() => this.reset(), 1400);
      return;
    }

    if (state === "error") {
      this.button.dataset.copied = "false";
      this.button.textContent = "Copy failed";
      this.timer = window.setTimeout(() => this.reset(), 1800);
    }
  }

  reset() {
    this.state = "";
    delete this.dataset.state;
    delete this.button.dataset.copied;
    this.button.textContent = this.label;
  }

  clearTimer() {
    if (this.timer) {
      window.clearTimeout(this.timer);
      this.timer = 0;
    }
  }
}

async function writeClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.className = "mm-visually-hidden";
  document.body.append(textarea);
  textarea.select();

  try {
    const copied = document.execCommand("copy");
    if (!copied) {
      throw new Error("Copy command was rejected");
    }
  } finally {
    textarea.remove();
  }
}

if (!customElements.get("mm-copy")) {
  customElements.define("mm-copy", MMCopy);
}

/* mm-disclosure.ts */
class MMDisclosure extends HTMLElement {
  connectedCallback() {
    this.trigger = this.querySelector("[data-mm-disclosure-trigger]") || this.querySelector("button");
    this.panel = this.querySelector("[data-mm-disclosure-panel]");

    if (!this.trigger || !this.panel) {
      return;
    }

    this.idBase = this.id || `mm-disclosure-${Math.random().toString(36).slice(2)}`;
    this.triggerId = this.trigger.id || `${this.idBase}-trigger`;
    this.panelId = this.panel.id || `${this.idBase}-panel`;
    this.trigger.id = this.triggerId;
    this.panel.id = this.panelId;

    this.trigger.setAttribute("aria-controls", this.panelId);
    this.trigger.addEventListener("click", this);

    const startsOpen = this.hasAttribute("open") || this.trigger.getAttribute("aria-expanded") === "true";
    this.setOpen(startsOpen);
  }

  disconnectedCallback() {
    if (this.trigger) {
      this.trigger.removeEventListener("click", this);
    }
  }

  handleEvent(event) {
    if (event.type === "click") {
      this.setOpen(this.trigger.getAttribute("aria-expanded") !== "true");
    }
  }

  setOpen(open) {
    this.toggleAttribute("open", open);
    this.trigger.setAttribute("aria-expanded", String(open));
    this.panel.hidden = !open;
    this.dispatchEvent(new CustomEvent("mm-disclosure-toggle", {
      bubbles: true,
      detail: { open },
    }));
  }
}

if (!customElements.get("mm-disclosure")) {
  customElements.define("mm-disclosure", MMDisclosure);
}

/* mm-tabs.ts */
class MMTabs extends HTMLElement {
  connectedCallback() {
    this.tablist = this.querySelector("[role='tablist'], [data-mm-tabs-list]");
    this.tabs = Array.from(this.querySelectorAll("[role='tab'], [data-mm-tab]"));
    this.panels = Array.from(this.querySelectorAll("[role='tabpanel'], [data-mm-panel]"));

    if (!this.tablist || this.tabs.length === 0 || this.panels.length === 0) {
      return;
    }

    this.setupRoles();
    this.tabs.forEach((tab) => {
      tab.addEventListener("click", this);
      tab.addEventListener("keydown", this);
    });

    const selected = this.tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || this.tabs[0];
    this.selectTab(selected, false);
  }

  disconnectedCallback() {
    if (!this.tabs) {
      return;
    }

    this.tabs.forEach((tab) => {
      tab.removeEventListener("click", this);
      tab.removeEventListener("keydown", this);
    });
  }

  handleEvent(event) {
    if (event.type === "click") {
      this.selectTab(event.currentTarget, true);
      return;
    }

    if (event.type === "keydown") {
      this.onKeydown(event);
    }
  }

  setupRoles() {
    const base = this.id || `mm-tabs-${Math.random().toString(36).slice(2)}`;
    this.tablist.setAttribute("role", "tablist");

    this.tabs.forEach((tab, index) => {
      const panel = this.panels[index];
      const tabId = tab.id || `${base}-tab-${index + 1}`;
      const panelId = panel.id || `${base}-panel-${index + 1}`;

      tab.id = tabId;
      tab.type = tab.tagName === "BUTTON" ? "button" : tab.type;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panelId);

      panel.id = panelId;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tabId);
    });
  }

  selectTab(tab, emit) {
    const index = this.tabs.indexOf(tab);

    this.tabs.forEach((item, itemIndex) => {
      const selected = itemIndex === index;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      this.panels[itemIndex].hidden = !selected;
    });

    tab.focus();

    if (emit) {
      this.dispatchEvent(new CustomEvent("mm-tabs-change", {
        bubbles: true,
        detail: { index, tab, panel: this.panels[index] },
      }));
    }
  }

  onKeydown(event) {
    const current = this.tabs.indexOf(event.currentTarget);
    let next = current;

    if (event.key === "ArrowRight") {
      next = (current + 1) % this.tabs.length;
    } else if (event.key === "ArrowLeft") {
      next = (current - 1 + this.tabs.length) % this.tabs.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = this.tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    this.selectTab(this.tabs[next], true);
  }
}

if (!customElements.get("mm-tabs")) {
  customElements.define("mm-tabs", MMTabs);
}

/* index.ts */


