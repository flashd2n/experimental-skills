# Page layouts

Choose the composition that gives the user's main content the most space. Dimensions below describe the examples at their original size. The amount of content that fits determines when to change layout.

## Frame and available space

A self-contained app view normally starts with the [44px title bar](components.md#title-and-context-bars). If a surrounding tab or page already names the app, begin directly with the content. The lack of a title in some examples reflects the surrounding frame, independent of screen width or theme.

Stack the required bands edge to edge. Let the main table, chart or form occupy the remaining height. Keep its header and any action bar in view when the body is long. A short list leaves quiet Ink below it. Keep rows their normal height. On a short screen, trim contextual detail before reducing the space for the main task.

## Record list

[Wide, 1200px](screens/grid.png) · [Compact, 480px](screens/compact.png) · [Progress table, 984px](screens/book.png)

- **Wide.** Title, full-width metrics, one toolbar, table headings, rows and an optional bottom context strip. The wide example fits 11 rows in 567px of height. Use the same alignment across the whole table, without an outer gutter.
- **Compact.** In the example, five stacked metrics become three inline metrics in one strip. Twelve columns become four. Tabs and counts remain, while search and secondary tools give up space. Keep the identifier, distinguishing value and status legible. Use an ellipsis for long names before clipping comparable numbers.
- **Simpler list.** If the figures need no notes, use a 48px strip of small labelled totals grouped at the left. Keep the rest of the strip clear. Where progress matters, a thin bar with a percentage can replace a full status badge.

For an incident queue, the same composition could give the most prominent metric to unassigned incidents, keep the service and severity visible in each row, and drop secondary timestamps first.

## Entry and editing

[Paired fields, 620px](screens/ticket.png) · [Single column with warning and focus, 398px](screens/narrow.png)

Place a 48px subject band above the form. Give its left side a 16px semibold code, a muted name and one short caption. Place compact figures on the right, with vertical separators. Retain the identity and most useful reading as space tightens.

Group fields on Ink under small uppercase labels, separated by horizontal lines. Use 12px side insets. Keep labels beside their controls, aligned to the same starting edge. The example uses a 72px label column and a 12px gap to the control.

Use two equal columns with a 24px gutter where each control can still be about 150px wide. With the example labels, the pair fits at 516px. Let long choices and values with adjacent presets span both columns. At smaller sizes omit optional presets and stack the field pairs while retaining side labels. Keep very wide forms grouped toward the left, around 768px maximum field area.

Finish with a raised action bar, about 44px tall. Place the summary and a quieter second line on the left, the primary action on the right. Keep any meaningful source or sharing strips below this bar.

## One subject

[Horizontal detail, 1340px](screens/detail.png) · [Panel example, 530px](screens/panels.png)

- **Short, wide view.** Use a 56px Surface header. Pair a 24px subject code with a name and caption at left. Balance it with a single 30px figure and a smaller signed change at right. Below, divide the width into adjacent columns of related facts. Use 10–12px horizontal and 8px vertical insets, 6px below the eyebrow, and a 4px gap between 16px lines. Allow more width for text-heavy groups. Keep the groups in one row for a shallow view.
- **Reference or directory.** For longer content, use a centred column up to 768px wide with 20px padding, 16px between panels and 24px between major sections. A short overview heading can use 30px bold Archivo with a 3px orange underline just beneath the word, then 14px muted introductory text. This treatment belongs on overview pages. The Riverside example applies this pattern to a fictional office.

For a [combined view](screens/depth.png), the example places a compact editing area below a list of levels in a 352px left column. Short labels sit inside the controls, and related controls form tight rows with 8px gaps. The chart and activity feed share the remaining width on the right. Align both columns beneath a common subject band and time strip.

## Analysis and comparison

- **[Chart first](screens/chart.png).** Use a compact subject line with key figures at right, an optional second line for a comparison, a plot filling the available body, then a 28px legend. Keep the time axis directly under the plot.
- **[Chart over table](screens/curve.png).** A 56px subject band and optional one-line notice sit above a shallow plot (176px here). Give the remaining height to the table. Repeat the selection as a translucent vertical band in the plot and an edged row in the table.
- **[Analysis with a side list](screens/analysis.png).** Run the subject header across both columns. Use the broad left side for the chart, a compact detail strip and a table. A 300px Surface column on the right holds short notices under a 32px heading. Keep the dividing rule continuous. If both would become cramped, move the supporting list below the main view.
- **[Breakdown and parallel tables](screens/split.png).** Lead with identity and metrics, then a full-width distribution and aligned comparison bars. Use the lower area for two equal tables with 24px section headings, counts and a shared vertical rule.
- **[Time matrix](screens/matrix.png).** Keep the row names together at left and repeated intervals equally spaced across the remaining width. Place the related detail and key in a raised band directly below.

Use the [data display guide](data-display.md) for the visual treatment of these elements.
