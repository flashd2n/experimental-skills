# Visual foundations

## Surfaces and text

Use the dark palette by default. In light mode the same layers and type hierarchy sit on cool pale greys. The names below describe visual roles throughout the guide.

| Role | Dark | Light | Where it appears |
| --- | --- | --- | --- |
| Ink | #0D161B | #E7EDF0 | Page canvas, open grid rows, form body, primary price plot |
| Surface | #14232B | #FFFFFF | Panels, summary strips, subject headers, some chart fields |
| Raised | #1A2A33 | #F4F8F9 | Title bar, toolbars, table headers, legends, action and context bars |
| Overlay | #24373F | #E4EBEE | Inputs, secondary buttons, chips, inactive segments |
| Line | #2C414B | #CFDAE0 | Outer borders and divisions between bands |
| Foreground | #E8F0F3 | #14232B | Primary names, figures and text |
| Muted | #A2B3BB | #5D7480 | Supporting names, field labels, secondary controls and flat values |
| Faint | #718892 | #8BA0AA | Eyebrows, captions, empty values, inactive states |

Use flat fills. Adjacent sections share one 1px line. Reduce line opacity to 60% inside panels and between metrics, 40–50% between grid rows. Tints in this guide are the named colour at the stated opacity over the local background.

## Meaningful colour

| Role | Dark | Light | Visual meaning |
| --- | --- | --- | --- |
| Accent | #FF7D45 | #DD5F26 | Action, selection, focus, an item awaiting action |
| Accent ink | #1A2A33 | #FFFFFF | Text on solid accent, including highlighted text |
| Info | #3384FF | #1A68E0 | In progress, active, informational |
| Up | #2FBF8F | #0D9873 | Complete, ready, gain, rising value or saving |
| Warn | #F2C14E | #A06A00 | Attention, paused, approaching a limit, invalid entry |
| Down | #FF5470 | #D31F47 | Failure, breach, loss or falling value |

Keep colour consistent across the same fact in a number, badge, summary and chart. Separate independent facts visually. A blue in-progress item can have an amber warning beside it. In trading, Buy and long use Info while Sell and short use Down. These are examples of opposing directions specific to that domain. A selected row gets an orange edge while its red loss stays red. Use the [category palettes](data-display.md#category-colours) for identity in charts.

The original palette has low-contrast pairs. On Surface, Faint is about 4.3:1 in dark and 2.7:1 in light. Light Accent and Up against white are about 3.66:1 and 3.65:1 respectively. Keep essential small text legible with Foreground or a sufficiently contrasting neutral, retaining the colour on a nearby marker or edge. Check actual pairs, especially on tinted backgrounds.

## Type

Use [Archivo Variable](../assets/Fonts/Archivo/) for words and [IBM Plex Mono](../assets/Fonts/IBM-Plex-Mono/) for numbers, times, short codes, identifiers and monograms. The bundled faces include the regular, medium and semibold weights used for figures. Use tabular numerals, consistent precision within a column and aligned units. Keep long names in Archivo.

| Role | Face and weight | Size / line height | Detail |
| --- | --- | --- | --- |
| Body, controls, labels | Archivo 400, 500 for emphasis | 12 / 16px | Sentence case |
| Caption, note, badge | Archivo 400 or 500 | 11 / 16px | 14px line height in a two-line title |
| Eyebrow | Archivo 600 | 11 / 16px | Uppercase, 0.14em tracking, Faint |
| Title | Archivo 600 | 14 / 17.5px | −0.025em tracking |
| Figure | Plex Mono 400, 500 or 600 | 12 / 16px | 11px in a dense detail group |
| Monogram | Plex Mono 600 | 11 / 16px | Uppercase, 0.1em tracking |
| Compact metric | Plex Mono 600 | 14 / 14px | Beside a label or beneath a short eyebrow |
| Summary figure | Plex Mono 600 | 20 / 20px | −0.025em tracking |
| Focal figure | Plex Mono 600 | 24 or 30px, single line | Reserved for one subject or headline reading |

## Geometry and depth

- Base spacing is 4px. Use 2px for a close label-to-value gap, 4–6px within controls, 8px between related elements, 10–12px in bars and panels, 16px between groups and 24px between form columns.
- Keep corners square through panels, buttons, fields, segments, status badges and tooltips. Round status dots, circular plot marks and scrollbar thumbs. A focus outline has a slight 2px radius.
- Use only the panel shadow, on discrete panels and floating chart details. In dark mode use an inner white top hairline at 4% and a black shadow at 90%, 12px down, 32px blur, −18px spread. In light mode use an 80% white inner line and #14232B at 45%, 12px down, 28px blur, −20px spread. Both have zero horizontal offset. Leave adjoining bands flat.

## Marks and icons

Use the [NXT mark](../assets/Logos/nxt-mark.svg) at 16–64px where NXT branding belongs. Preserve its dark field and orange edge in both themes. Set an accompanying name in Archivo semibold. The [192px app tiles](../assets/Icons/) identify individual NXT apps in a catalogue or launcher. Reserve each for its named app. Use a two-letter monogram in an app title bar.

Keep interface icons simple, monochrome and the colour of the adjacent label. Typical glyphs are 16px or 14px within a 24px square button. The [sun](../assets/Glyphs/sun.svg) and [moon](../assets/Glyphs/moon.svg) show the weight and scale of the theme switch. Use a small triangle for sort direction and a chevron for a choice field.
