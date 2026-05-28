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

export {};
