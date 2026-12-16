# Components and states

Use [foundation colours and type](foundations.md) across each component. Dimensions include borders unless described as padding or insets.

## Title and context bars

See [the full frame](screens/grid.png) and [two context bars](screens/book.png).

- **Title.** A 44px Raised strip with a bottom line and a 3px leading rail where status is shown. Inset the identity by 12px, then place a bordered 24px square Overlay monogram, a 10px gap and a 14px semibold title over an 11px Faint caption. Truncate each line independently. At right, use a 6px gap between any chips and the optional 24px theme button, with 12px to the edge.
- **Connection and group.** Where relevant, pair a 6px dot and a short 11px medium label inside a square Overlay chip with a Line border, 8px horizontal and 4px vertical padding. A group or Channel uses its own colour on the rail and matching dot. Without a group, a connected rail is Info and the ready dot is Up. Connecting uses Accent, disconnected uses Faint. Omit these cues when the app has no such status.
- **Bottom context.** Use a 28px Raised strip with a top border, 12px side insets and 12px gaps. Place an eyebrow at left, a single 11px summary in the flexible middle and a time or dot with short status text on the right. If both are relevant, source sits above sharing. Omit repeated frame information in an embedded view.

## Metrics, panels and lists

- **[Full metrics](screens/grid.png).** One continuous Surface strip, 75px high with a bottom rule. Give each metric 12px horizontal and 8px vertical padding. Stack an eyebrow, 2px gap, 20px figure, 4px gap and 11px note. Separate neighbours with a 60% Line rule. Keep most numbers Foreground so the few coloured values stand out.
- **[Compact metrics](screens/compact.png).** Drop all notes together. Align the eyebrow and a 14px figure on one baseline with a 6px gap and 6px vertical padding. The strip is 29px high. If still crowded, remove the least useful metrics one at a time.
- **[Panel](screens/panels.png).** Use a Surface rectangle with a Line border and panel shadow. The optional 36px header has 12px side insets, an eyebrow on the left, small secondary actions on the right and a bottom rule. Each field row has 8px vertical and 12px horizontal padding. Align a muted label and right-aligned mono value on a common baseline, separated by at least 16px. Show an empty field as a faint italic em dash.
- **[Notice list](screens/analysis.png).** Divide entries with 40% Line rules. Allow 10px horizontal and 8px vertical padding. Place a severity dot, ID and time on a faint metadata line. Use 12px foreground text for the subject, then 11px supporting values. Use the same selected edge as a table row.

## Toolbar and controls

See [toolbar and badges](screens/grid.png), [entry controls](screens/ticket.png) and [invalid, focused and disabled states](screens/narrow.png).

| Element | Visual treatment |
| --- | --- |
| Toolbar | Raised band with 12px side and 6px vertical insets, 12px between groups and a bottom rule. Tabs at left, filters next, flexible search in the middle, compact status and secondary action at right. |
| Tabs | Text directly on the bar with 10px side and 4px vertical padding. Active label is medium Foreground with a 2px Accent underline and Accent mono count. Inactive label is Muted with a Faint count. |
| Input, search, select | 26px high, 1px Line edge, Overlay fill, 8px side and 4px vertical padding. Use Foreground for entered text, Faint for hints. Set numbers in mono with a quieter unit at right. |
| Segments | Equal adjacent 26px choices sharing 1px seams. Inactive choices match secondary controls. The selected choice has a complete 60% Accent border, 15% Accent tint and Accent text. For opposing states such as Buy and Sell, substitute Info and Down respectively. |
| Secondary button | 26px high, Overlay fill, 1px Line border, Muted text and 8–10px side padding. Compact presets use 11px mono text and 6px side padding. |
| Primary button | One prominent action where needed. Solid Accent with Accent ink, 12px medium label, 12px side and 6px vertical padding, matching 1px edge, 30px overall. Leave read-only views free of a decorative primary button. |
| Icon button | 24px square secondary button with a centred 14px glyph, such as a sun or moon. |

A compact [view switch](screens/timeline.png) may use a stronger selected state than a form segment. Use a bordered Overlay enclosure with a 2px inset, 11px semibold uppercase labels and a solid Accent rectangle behind the current view.

## Feedback

- **Status badges.** Use square corners, an 11px medium label, 6px horizontal and 2px vertical padding and a 1px edge, 22px high. Info, Up, Warn and Down use matching text, a 50% border and 10% tint. Accent uses a 60% border and 15% tint. Inactive uses Faint text, Line border and Overlay fill. A brief side or direction can use plain 11px semibold text. Space adjacent 6px alert dots 4px apart.
- **Hover and focus.** Secondary buttons gain an Accent edge and text. A primary button brightens slightly. Inactive tabs and segments brighten to Foreground. Focus is a 2px Accent outline with a 2px gap. Keep this distinct from a selected border. Highlight selected text with Accent and Accent ink.
- **Disabled and invalid.** Disabled controls have an Overlay fill, Line edge and Faint label. Keep the reason near the control or in the action summary. A field needing correction gets a Warn edge and one 11px Warn line 2px beneath the control, aligned with the value.
- **Inline notice.** For a proposal, confirmation or problem, use a narrow tinted band with 10% colour and a 40% edge. Match the eyebrow to the state and keep the message neutral. An optional small secondary action sits flush right.
- **Empty, waiting and error views.** Keep the surrounding structure. Centre a short 12px message in the vacant area with 24px breathing room. A two-line state uses a 14px muted heading and 12px explanation. For a blocking error use a single panel up to 512px wide with a small Down detail and secondary action.
- **Motion and scroll.** Use brief colour changes around 150ms. A live dot or connecting rail can gently pulse from 35% to full opacity over 1.4s. Keep reduced-motion views still. Use a slim rounded Line thumb on a transparent track, 4px visible within a 10px gutter, brightening to Faint on hover.
