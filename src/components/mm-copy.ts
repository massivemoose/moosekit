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

export {};
