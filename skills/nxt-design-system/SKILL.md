---
name: nxt-design-system
description: Design, style, or visually review web applications in the interop.io NXT style. Use for NXT page layouts, responsive density, typography, colour, controls, tables, forms, charts, and visual states in any domain.
---

# NXT visual design for web applications

Apply NXT to the content and features the user requested. Choose examples by the shape of the work. A trading blotter, an insurance claims queue and a wealth management account list can share a layout while showing entirely different fields. An energy forecast and a portfolio history can share a time axis while using different units and marks.

Keep the product's own terminology, actions and information hierarchy. Treat the pictured data, badges and chart categories as examples. Assign colours by what a state means in the current app. Leave out sample branding, connection indicators and sharing strips where they have no meaning.

## Compose the view

Start with the [visual foundations](references/foundations.md) for the exact palette, type and spacing. Pick the closest [layout](references/layouts.md) and inspect its linked image at native size when possible. Use the [component details](references/components.md) for controls and states, and the [data display guide](references/data-display.md) for grids, charts and embedded graphics.

| Main task | Visual model |
| --- | --- |
| Scan records and compare status | [Full table](references/screens/grid.png) · [Compact table](references/screens/compact.png) |
| Enter or edit values | [Paired fields](references/screens/ticket.png) · [Single column](references/screens/narrow.png) |
| Inspect one subject | [Horizontal summary](references/screens/detail.png) · [Stacked panels](references/screens/panels.png) |
| Read change over time | [Time series](references/screens/chart.png) · [Curve and table](references/screens/curve.png) |
| Compare several views of the same data | [Analysis and notices](references/screens/analysis.png) · [Breakdown](references/screens/split.png) |

## Preserve the family resemblance

- **Shape the page around the work.** Give the main grid, chart or form the available space. Use adjoining horizontal bands and single hairlines. Reserve separate bordered panels for distinct groups. Avoid a decorative masthead, oversized page title, floating cards or a navigation sidebar added purely for styling.
- **Keep the scale small.** Use 12px Archivo for the interface, 11px for labels and captions, and IBM Plex Mono for comparable figures. Use 12px outer insets within bands, 8px inside table cells, square corners and 1px rules.
- **Let contrast show importance.** Start in dark blue-slate unless a light theme is requested or already in use. Keep ordinary values neutral. Spend orange on action, selection and focus. Pair every meaningful colour with a label, sign, shape or position.
- **Protect vertical space.** Keep rows and summary strips on one line. At narrower widths remove optional notes, secondary metrics and lower-priority columns before sacrificing the subject or key value. Let paired form fields become one column.
- **Extend by analogy.** For an unfamiliar component, match its nearest functional neighbour. A filter choice can look like a segment, a queue like a table, and a side inspector like a panel of labelled values. Keep their existing type, spacing and visual states.

Review the result at wide and narrow sizes. Check the first visible subject, row count, alignment of digits, separation of selected and hovered items, focus visibility and contrast in each requested theme. Compare proportions and emphasis with the examples even when the content differs.
