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

export {};
