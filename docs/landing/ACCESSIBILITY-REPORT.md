# Accessibility Report — CheckmaîtréX App Public Entry

Date of report: 2026-12-30.

## 1. What was checked

- Reduced motion via `emulateMedia({ reducedMotion: 'reduce' })` on a mobile viewport (390×844).
- Keyboard: Tab and Enter on the intro target.
- Mobile menu open/close and Escape.
- Semantic structure, alt text, ARIA labels, and focus-visible CSS.
- Touch target sizes and hit areas.

## 2. Results

- All ten intro stages advance under reduced motion.
- Running animations: 0 at every stage; 0 infinite animations.
- Titles and section headings remain visible (opacity 1).
- Landing sections remain visible and readable.
- Tab moves focus to the stage target button; Enter advances the stage.
- Mobile menu: 343×428, nine links, closes with Escape.
- No horizontal overflow on mobile at any section.
- Focus-visible styles exist (`:focus-visible` rules in the CSS).
- Interactive elements use native `button` elements with `aria-label`.
- The smallest visible target is about 28×28 px; its `::after` hit area extends it to roughly 46×46 px. Browser hit-testing returned true at every target.
- `aria-live` is used for status text in the intro and landing.

## 3. Not checked

- Screen-reader run (NVDA, VoiceOver, TalkBack).
- Contrast ratios against WCAG thresholds.
- 200% zoom reflow.
- Full tab-order audit across all sections.
- Firefox and WebKit behavior.
- Physical Android and iOS devices.

## 4. Outcome

The public entry meets the checks listed in section 2. The items in section 3 are open and are recorded as limitations, not as passes.
