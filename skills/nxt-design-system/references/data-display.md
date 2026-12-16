# Tables, charts and embedded graphics

Use the [foundation palette](foundations.md) for all surfaces, text and states. Let alignment and length carry comparisons. Reserve stronger colour for the few marks that need it.

## Tables

[Wide table](screens/grid.png) · [Compact table](screens/compact.png) · [Progress table](screens/book.png)

- Use a single continuous grid on Ink. Give the Raised heading row a solid bottom rule, 8px side and 6px vertical cell padding, about 29px overall. Use faint, semibold 11px headings with 0.14em tracking. Uppercase short headings. Retain mixed case for abbreviations and compact sortable labels. The active heading and its small up or down triangle are Accent.
- Use 32px rows for a list with badges, 28px for comparison tables, or about 25px for a dense time series. Give cells 8px horizontal padding. Keep content vertically centred, single-line and separated by subtle horizontal rules. Leave ordinary rows unstriped and reserve vertical rules for group boundaries.
- Align names, short codes, identifiers and times left. Align amounts, prices, percentages and their headings right. Use a stronger weight for the main identifier, Muted for supporting names, Faint for low-priority metadata and an em dash for missing values. Use mono digits and explicit signs for changes. Preserve enough width for the widest meaningful figure.
- On hover, tint the row with 60% Overlay. Show selection with a 10% Accent wash across the row and a solid 2px Accent line at the left. Keep cell text aligned across selected and unselected rows. An exceptional row can have a very light 5% Down wash. Selection takes visual priority over that wash.
- When narrowing the table, preserve the identity, primary comparison and state. Remove optional metrics and secondary identifiers before reducing text size. Let a descriptive name absorb spare width. Keep column headings aligned with values as rows scroll.

## Marks within rows

| Comparison | Appearance |
| --- | --- |
| [Progress](screens/book.png) | A square-ended 6px bar centred on a 1px track of the same colour at 50% opacity. Use the item's state colour. Place a fixed-width mono percentage at right. |
| [Position in range](screens/detail.png) | 4px Overlay track with Line fill up to a 2 × 10px Foreground marker. Write the two endpoints above it. |
| [Share of total](screens/split.png) | A 24px stacked strip with 1px seams. Place percentages inside segments only where they fit. Repeat the ordered swatches, labels and values underneath. |
| [Actual against target](screens/split.png) | A 6px coloured bar over a 10px Overlay target band. A 1px vertical tick marks the target. Keep the actual figure and difference in aligned columns. |
| [Time matrix](screens/matrix.png) | A 176px label area in this example, then equal cells with quiet 1px divisions. Align small bars to a common baseline. Use a thin vertical time marker, an Accent tint for selection, and a dashed outline for a proposed value. |

## Full charts

**[Continuous line and volume](screens/chart.png)**

Give the main curve a 2px Foreground stroke. A subtle wash beneath it fades from 14% Foreground to clear. Use a 1.5px Muted comparison and a 1px Faint reference, both around 70% opacity. Keep horizontal and vertical guides thin, at 55% and 35% Line respectively. Use small 10–11px mono axis figures, value labels at right and time underneath. Align narrow volume bars below the main curve in Faint at 45%.

Where events sit on the curve, use category-coloured circles with a 2px Ink edge. Let area represent magnitude and explain that scale in the key. A 28px Raised legend pairs short sample strokes or 8px swatches with 11px labels.

For a hovered point, show a fine vertical guide, a contrasting point and a compact near-opaque Raised tooltip, offset about 12px to the clearer side. Give it a Line border, panel shadow, 10px horizontal and 6px vertical padding, a 14px mono headline value and 11px labelled details.

**[Stepped comparison](screens/curve.png) and [stacked series](screens/analysis.png)**

Use flat steps for distinct intervals. A bright 1.5px trace and a dim reference can enclose a 16% Muted band. Align a selected interval with a 16% Accent vertical wash. Use a finer dashed time marker for the present. Subdue older intervals. Keep the key and data labels clear of peaks.

For stacked generation, use the two source colours at about 55% opacity. Keep the total line Foreground and distinguish the comparison with a dashed line. Align a smaller bar plot underneath on the same time scale. Label each series and show the unit once per group.

## Other chart patterns

- **[Events over time](screens/events.png).** Keep the underlying range marks quiet. Pair an upward Info triangle and downward Down triangle with dashed averages in the corresponding colours. Repeat events as dots on labelled rows beneath the plot, aligned to the same dates. A thin Accent ring can mark the selected event without obscuring its direction.
- **[Diverging bars](screens/position.png).** Draw the zero line clearly. Anchor bars above and below it, with subdued dashed thresholds. Pair the summary with a matrix on the same interval spacing. Use Info and Down for opposing sides, Up and Down for gains and losses.
- **[Several aligned plots](screens/timeline.png).** Use equal plotting widths, one time axis below the last plot and a continuous vertical time marker. Give each measure its own scale and compact in-plot key. A row of small pictograms can summarise the intervals. Keep the same colour for a subject across icons, labels and areas.
- **[Depth and time strip](screens/depth.png).** Proportional, right-anchored 12% state tints behind rows show cumulative size without competing with the figures. Separate the two sides with a quiet labelled band. In the time strip, use equal slots with 1px gaps, a 2px Accent top edge for the chosen slot and a matching label.

## Category colours

Use these colours on marks and matching labelled swatches. The names identify the examples in the images. Label the actual categories of the new application. Keep text neutral. For other subjects, choose only as many distinct swatches as the comparison needs. Use the same order in every plot, key and breakdown. Use Faint for an unknown category.

| Example category in display order | Dark | Light |
| --- | --- | --- |
| Primary | #3384FF | #1A68E0 |
| Lit | #009BAB | #009294 |
| SI | #9270F4 | #7046CF |
| Dark venue | #D3329D | #B70385 |
| Block | #BC8900 | #A67700 |
| Wind | #38B6E8 | #0F7FA8 |
| Solar | #C6B32F | #8A7A10 |

The first five form one series for venues. Wind and solar form a separate pair. Keep category colour distinct from selection, movement and warnings through labels, placement and mark shape.
