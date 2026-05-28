# Moosekit Design Notes

Moosekit is the reusable personal and project design system for Massive Moose
and Ovek. It should feel calm, technical, content-forward, and slightly warm.

## Principles

- Dark mode only.
- Plain HTML should look good without per-element classes.
- CSS carries the visual language.
- JavaScript only adds small behaviors.
- Native HTML is preferred over custom elements.
- Classes describe meaningful layout or patterns, not one-off styling.
- The tone is personal technical site and tasteful OSS project, not SaaS
  marketing.

## Visual Language

The palette uses charcoal backgrounds, warm text, quiet borders, and a single
amber accent. Surfaces are subtle and mostly separated by border, not heavy
shadow. Typography uses the system sans stack and a compact monospace stack.

Main values live in `src/css/tokens.css`:

- `--mm-bg`: page background.
- `--mm-surface` and `--mm-surface-2`: panels, cards, code, and form controls.
- `--mm-text`, `--mm-strong`, `--mm-muted`, `--mm-faint`: text hierarchy.
- `--mm-accent`: primary accent for links, focus, badges, and primary actions.
- `--mm-measure` and `--mm-wide`: prose and wide page widths.

## Class Model

Use classes for semantic layout and reusable patterns:

```txt
.mm-site
.mm-container
.mm-wide
.mm-header
.mm-brand
.mm-mark
.mm-nav
.mm-hero
.mm-kicker
.mm-lede
.mm-actions
.mm-button
.mm-panel
.mm-card
.mm-card-header
.mm-pill
.mm-status
.mm-band
.mm-grid
.mm-specimen
.mm-prose
.mm-callout
.mm-footer
```

Avoid utility-heavy markup. If a page needs many one-off classes, improve the
CSS substrate instead.

## Components

Custom elements are reserved for behavior:

- `mm-copy`: copy text to the clipboard.
- `mm-disclosure`: enhance a trigger/content disclosure island.
- `mm-tabs`: accessible tabs over light DOM markup.

Do not create custom elements for headings, links, buttons, cards, or layout.
