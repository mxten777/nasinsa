# JEONGYU Premium Design 3.0 — Typography

## Font roles

| Role | Font stack | Use |
|---|---|---|
| Korean content and headings | `Pretendard Variable`, Pretendard, system Korean sans fallbacks | Korean body, headings, navigation, member names and controls |
| Editorial Latin and numerals | `Cormorant Garamond`, Times New Roman, serif | Small indices and restrained editorial numerals |
| English labels | `Geist`, Korean sans fallback | Eyebrows, navigation labels and metadata |

Pretendard Variable is loaded from jsDelivr; Cormorant Garamond and Geist are loaded from Google Fonts in [index.html](../index.html). Browser measurements on the home page confirmed all three font faces loaded. System fallbacks remain in place if a remote font service is unavailable.

## Hierarchy and measured styles

- Body: Pretendard Variable, 16px base, 1.75 line-height.
- Korean headings: variable weight 480, `letter-spacing: -.035em`, keep-word wrapping.
- Home hero desktop: 66px, weight 480, 1.22 line-height, `-.05em` tracking.
- Home hero mobile: fluid 34–40px, weight 480, 1.34 line-height; 320px compact rule uses 33px.
- Supporting hero copy: 17px/1.85 desktop and 16px/1.82 mobile.
- Navigation: 15px/500; header CTA: 14px/550.
- Section descriptions: 16px/1.82 desktop and 15px/1.8 mobile.

Sizes and weights are independent across desktop and mobile breakpoints. Korean is not set in a Latin serif stack; serif typography is reserved for numerals and English editorial details.

## Baseline decision

The initial NASINSA `src/index.css` uses Pretendard Variable for Korean and was restored as the design baseline. The prior Premium Green stylesheet declared Georgia/Times as its display face; in the captured Korean hero this fell back to an unsuitable serif rendering. The new system uses Pretendard for Korean display text while retaining Cormorant/Geist only where their Latin glyphs are appropriate.

Representative screenshot comparison: `../captures/JEONGYU_PREMIUM_DESIGN_3/comparisons/home-pc.png` and `home-mobile.png`.
