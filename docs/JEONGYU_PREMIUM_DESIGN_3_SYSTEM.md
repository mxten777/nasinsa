# JEONGYU Premium Design 3.0 — Design System

## Tokens

Defined in [premium-design-3.css](../src/premium-design-3.css):

| Category | Token / rule |
|---|---|
| Forest Black | `--green-forest: #102e25` |
| Prestige Green | `--green-deep: #194535` |
| Muted Sage | `--green-sage: #839b89` |
| Warm Ivory / White | `--surface-ivory: #f5f2ea`, `--surface-white: #fff` |
| Text | `--text-charcoal: #202923`, `--text-muted: #505d54` |
| Dividers and controls | `--border-subtle: #d7ddd6`, `--border-control: #74847a` |
| Korean / editorial / label type | `--font-korean`, `--font-editorial`, `--font-label` |
| Content width | `--content-max: 1240px` |
| Grid gutter | `--grid-gutter: clamp(20px, 3vw, 42px)` |
| Section spacing | `--section-space: clamp(68px, 7.5vw, 104px)` |
| Radius / shadow | `--radius-control: 0px`, `--shadow-flat: none` |
| Motion | `--motion-fast: 180ms`, `--motion-easing: ease`; reduced-motion override disables normal transitions |

The responsive CSS breakpoints are 1023px, 767px, and 359px. These remain media-query values rather than custom properties, which are not portable as media-query operands in the current CSS toolchain.

## Layout rules

- Keep the main content within 1240px with fluid horizontal gutters.
- Use four direct practice links on desktop and a two-column index on mobile.
- Use editorial rows, dividers, and asymmetric image/text layouts instead of repeated rounded cards.
- Keep profile portraits at consistent aspect ratios; stack on mobile without shrinking the image to a thumbnail.
- Use flat controls, minimal borders, and no decorative drop shadows.
- Desktop/mobile header heights are 84px and 68px.
- Hero photo has an explicit “도시·건축 참고 이미지” caption so it is not represented as a Jeongyu office or project.

## States and accessibility behavior

- Active navigation is indicated with an underline.
- Focus-visible controls use a high-contrast outline; the site includes a skip link.
- The mobile menu uses a native dialog and supports Escape close.
- `prefers-reduced-motion` reduces transition duration and disables smooth scrolling.
- Representative measured contrast ratios: `#202923` on white **14.97:1**; `#505d54` on ivory **6.19:1**; ivory on Forest Black **13.04:1**. These samples are not a full-site accessibility certification.
