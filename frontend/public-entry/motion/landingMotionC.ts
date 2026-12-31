import type { MotionSeed } from './motionTypes.ts'
import { EASE_CINEMA, EASE_OUT, EASE_SOFT } from './motionTypes.ts'
import {
  breathe,
  fade,
  floatLoop,
  focusGlow,
  glideX,
  gleam,
  glowLoop,
  grow,
  lift,
  opt,
  pop,
  rise,
  seedFactory,
  slideX,
  spin,
  spinLoop,
  stretchX,
  sweepX,
  swing,
  tilt,
} from './patterns.ts'

/* ------------------------------------------------------------------ */
/* MAÎTRONX                                                            */
/* ------------------------------------------------------------------ */

const maitronx = seedFactory('landing-maitronx', 'Section 08 · MaîtronX')

const maitronxSeeds: MotionSeed[] = [
  maitronx('maitronx-overline', 'viewport', 'Typography', 'MaîtronX overline slide', 'The MaîtronX overline slides in from the left', slideX(-21, 3, 0), opt(615, 56, EASE_OUT)),
  maitronx('maitronx-title', 'viewport', 'Typography', 'MaîtronX title rise', 'The MaîtronX headline rises into place', rise(37, 10), opt(895, 116, EASE_CINEMA)),
  maitronx('maitronx-lead', 'viewport', 'Typography', 'MaîtronX lead rise', 'The MaîtronX lead paragraph rises after the headline', rise(23, 3), opt(775, 222, EASE_OUT)),
  maitronx('maitronx-point', 'viewport', 'Typography', 'Concept points slide', 'The assistant concept points slide in from the left in sequence', slideX(-22, 3, 0), opt(640, 320, EASE_OUT, 90)),
  maitronx('maitronx-disclaimer', 'viewport', 'Glass surface', 'Disclaimer rise', 'The concept disclaimer rises in under the points', rise(16, 3), opt(720, 520, EASE_OUT)),
  maitronx('maitronx-console', 'viewport', 'Glass surface', 'Console panel settle', 'The MaîtronX console panel scales into place', pop(0.9, 0, 7), opt(990, 270, EASE_CINEMA)),
  maitronx('maitronx-console-glow', 'viewport', 'Lighting', 'Console glow fade', 'The warm corner glow fades onto the console', fade(0, 1), opt(1120, 310, EASE_OUT)),
  maitronx('maitronx-console-scan', 'viewport', 'Lighting', 'Console scan fade', 'The scan band fades into the console panel', fade(0, 0.75), opt(900, 380, EASE_OUT)),
  maitronx('maitronx-console-label', 'viewport', 'Typography', 'Console label slide', 'The console label slides in at the top of the panel', slideX(-18, 3, 0), opt(620, 420, EASE_OUT)),
  maitronx('maitronx-console-badge', 'viewport', 'Micro-interaction', 'Console badge pop', 'The concept-preview badge pops in beside the label', pop(0.7, 8), opt(600, 460, EASE_CINEMA)),
  maitronx('maitronx-board', 'viewport', 'Chessboard transformation', 'Analysis board tilt-in', 'The analysis board scales and tilts into the console', pop(0.8, -4, 5), opt(980, 400, EASE_CINEMA)),
  maitronx('maitronx-board-glow', 'viewport', 'Lighting', 'Analysis board glow fade', 'The glow around the analysis board fades in', fade(0, 0.9), opt(1000, 480, EASE_OUT)),
  maitronx('maitronx-analysis-line', 'viewport', 'Product demonstration', 'Analysis lines slide', 'The sample analysis lines slide in one after another', slideX(-20, 3, 0), opt(600, 560, EASE_OUT, 80)),
  maitronx('maitronx-sigil', 'viewport', 'Logo & branding', 'Sigil swing-in', 'The MaîtronX sigil swings into place', pop(0.35, -45, 4), opt(880, 460, EASE_CINEMA)),
  maitronx('maitronx-sigil-ring', 'viewport', 'Lighting', 'Sigil ring turn-in', 'The glint ring around the sigil turns open', spin(80, 0.5), opt(1000, 520, EASE_CINEMA)),
  maitronx('maitronx-sigil-piece', 'viewport', 'Logo & branding', 'Sigil emblem settle', 'The emblem inside the sigil settles into place', pop(0.5, 30, 3), opt(760, 600, EASE_CINEMA)),
  maitronx('maitronx-question', 'viewport', 'Product demonstration', 'Question bubble slide', 'The sample question bubble slides in from the left', slideX(-24, 3, -1), opt(700, 620, EASE_OUT)),
  maitronx('maitronx-answer', 'viewport', 'Product demonstration', 'Answer bubble slide', 'The sample answer bubble slides in from the right', slideX(24, 3, 1), opt(760, 700, EASE_OUT)),
  maitronx('maitronx-prompt', 'viewport', 'Micro-interaction', 'Prompt chips rise', 'The sample prompt buttons rise in sequence', rise(12), opt(560, 740, EASE_OUT, 60)),
  maitronx('maitronx-console-glow', 'loop', 'Lighting', 'Console glow breathe', 'The corner glow on the console swells', breathe(1.1, 0.5, 0.92), opt(5500, 0, EASE_SOFT)),
  maitronx('maitronx-console-scan', 'loop', 'Lighting', 'Console scan travel', 'The scan band travels across the console', sweepX(360, 0.75), opt(5200, 0, EASE_SOFT)),
  maitronx('maitronx-sigil-ring', 'loop', 'Lighting', 'Sigil ring orbit', 'The glint ring circles the sigil', spinLoop(360), opt(9000, 0, 'linear')),
  maitronx('maitronx-sigil-piece', 'loop', 'Logo & branding', 'Sigil emblem float', 'The emblem inside the sigil floats gently', floatLoop(4, -5, 4, 1.05), opt(4200, 0, EASE_SOFT)),
  maitronx('maitronx-board-glow', 'loop', 'Lighting', 'Analysis board glow breathe', 'The glow around the analysis board pulses', breathe(1.08, 0.45, 0.9), opt(3600, 0, EASE_SOFT)),
  maitronx('maitronx-prompt', 'hover', 'Hover', 'Prompt hover lift', 'Hovering a sample prompt lifts it', lift(2, 1.02), opt(240, 0, EASE_OUT)),
  maitronx('maitronx-point', 'hover', 'Hover', 'Concept point hover lift', 'Hovering a concept point lifts it slightly', lift(2, 1.025), opt(260, 0, EASE_OUT)),
  maitronx('maitronx-console', 'hover', 'Hover', 'Console hover tilt', 'Hovering the console tilts it a fraction', tilt(-0.7, 2, 1.008), opt(520, 0, EASE_CINEMA)),
  maitronx('maitronx-board', 'hover', 'Hover', 'Analysis board hover tilt', 'Hovering the analysis board tilts it toward the pointer', tilt(-1.2, 3, 1.02), opt(480, 0, EASE_CINEMA)),
  maitronx('maitronx-sigil', 'hover', 'Hover', 'Sigil hover growth', 'Hovering the sigil enlarges it', grow(1.08), opt(300, 0, EASE_OUT)),
  maitronx('maitronx-prompt', 'focus', 'Focus', 'Prompt focus glow', 'Keyboard focus adds a gold glow to the sample prompt', focusGlow(1.03, 10, 0.45), opt(240, 0, EASE_OUT)),
]

/* ------------------------------------------------------------------ */
/* FINAL CALL TO ACTION                                                */
/* ------------------------------------------------------------------ */

const finalCta = seedFactory('landing-final', 'Section 09 · Final Call to Action')

const finalSeeds: MotionSeed[] = [
  finalCta('cta-glow', 'viewport', 'Lighting', 'Final glow fade', 'The wide golden glow fades up behind the final call', fade(0, 1), opt(1300, 100, EASE_OUT)),
  finalCta('cta-halo', 'viewport', 'Environmental', 'Halo turn-in', 'The large dashed halo turns into view', spin(40, 0.7), opt(1300, 160, EASE_CINEMA)),
  finalCta('cta-ring', 'viewport', 'Environmental', 'Orbit ring widen', 'The wide orbit ring stretches out across the section', stretchX(0.4), opt(1100, 220, EASE_CINEMA)),
  finalCta('cta-piece', 'viewport', 'Chess-piece movement', 'Floating pieces swing in', 'The four floating pieces swing in one after another', swing(-18, 24), opt(900, 360, EASE_CINEMA, 110)),
  finalCta('cta-overline', 'viewport', 'Typography', 'Overline slide', 'The final overline slides in from the left', slideX(-18, 3, 0), opt(600, 420, EASE_OUT)),
  finalCta('cta-title', 'viewport', 'Typography', 'Final title rise', 'The final headline rises with a focus pull', rise(36, 10), opt(920, 460, EASE_CINEMA)),
  finalCta('cta-lead', 'viewport', 'Typography', 'Final lead rise', 'The final lead paragraph follows the headline', rise(20, 3), opt(780, 560, EASE_OUT)),
  finalCta('cta-actions', 'viewport', 'Section reveal', 'Action row rise', 'The register and sign-in row lifts into view', rise(16), opt(700, 640, EASE_OUT)),
  finalCta('cta-register', 'viewport', 'Micro-interaction', 'Register CTA pop', 'The register button pops in with a soft blur', pop(0.84, 0, 5), opt(650, 700, EASE_CINEMA)),
  finalCta('cta-signin', 'viewport', 'Micro-interaction', 'Sign-in CTA pop', 'The sign-in button pops in just after the register button', pop(0.86, 0, 4), opt(680, 760, EASE_CINEMA)),
  finalCta('cta-note', 'viewport', 'Typography', 'Preview note fade', 'The preview note fades in under the buttons', fade(0, 1), opt(760, 820, EASE_OUT)),
  finalCta('cta-rule', 'viewport', 'Typography', 'Gold rule extend', 'The gold rule extends out from the centre', stretchX(0.08), opt(900, 880, EASE_CINEMA)),
  finalCta('cta-wordmark', 'viewport', 'Logo & branding', 'Wordmark rise', 'The large wordmark rises from behind the rule', rise(26, 8), opt(900, 740, EASE_CINEMA)),
  finalCta('cta-letter', 'viewport', 'Typography', 'Wordmark letters pop', 'Each letter of the wordmark pops in sequence', pop(0.4, 0, 4), opt(640, 900, EASE_OUT, 36)),
  finalCta('cta-glow', 'loop', 'Lighting', 'Final glow breathe', 'The wide golden glow swells and relaxes', breathe(1.08, 0.55, 0.95), opt(5200, 0, EASE_SOFT)),
  finalCta('cta-halo', 'loop', 'Environmental', 'Halo orbit', 'The large dashed halo turns slowly', spinLoop(360), opt(26000, 0, 'linear')),
  finalCta('cta-ring', 'loop', 'Lighting', 'Orbit ring pulse', 'The wide orbit ring pulses with light', glowLoop(0.55, 0.95), opt(4200, 0, EASE_SOFT)),
  finalCta('cta-piece', 'loop', 'Chess-piece movement', 'Floating pieces bob', 'The four floating pieces bob gently out of phase', floatLoop(5, -12, 5, 1.04), opt(5600, 0, EASE_SOFT, 140)),
  finalCta('cta-register', 'hover', 'Hover', 'Register CTA hover lift', 'Hovering the register button lifts it with a scale', lift(3, 1.05), opt(300, 0, EASE_OUT)),
  finalCta('cta-signin', 'hover', 'Hover', 'Sign-in CTA hover lift', 'Hovering the sign-in button lifts it with its own scale', lift(3, 1.042), opt(300, 0, EASE_OUT)),
  finalCta('cta-wordmark', 'hover', 'Hover', 'Wordmark gleam', 'Hovering the wordmark gives it a soft gold gleam', gleam(18, 0.4, 1.1), opt(520, 0, EASE_OUT)),
  finalCta('cta-piece', 'hover', 'Hover', 'Floating piece hover growth', 'Hovering a floating piece enlarges it', grow(1.1), opt(360, 0, EASE_OUT)),
  finalCta('cta-letter', 'hover', 'Hover', 'Letter hover lift', 'Hovering a wordmark letter lifts and enlarges it', lift(4, 1.12), opt(240, 0, EASE_OUT)),
  finalCta('cta-register', 'focus', 'Focus', 'Register CTA focus glow', 'Keyboard focus adds a gold halo around the register button', focusGlow(1.045, 16, 0.5), opt(320, 0, EASE_OUT)),
  finalCta('cta-signin', 'focus', 'Focus', 'Sign-in CTA focus glow', 'Keyboard focus adds a softer halo around the sign-in button', focusGlow(1.04, 14, 0.45), opt(320, 0, EASE_OUT)),
]

/* ------------------------------------------------------------------ */
/* FOOTER                                                              */
/* ------------------------------------------------------------------ */

const footer = seedFactory('landing-footer', 'Section 10 · Footer')

const footerSeeds: MotionSeed[] = [
  footer('footer-brand', 'viewport', 'Logo & branding', 'Footer brand slide', 'The footer brand lock-up slides in from the left', slideX(-22, 3, 0), opt(700, 80, EASE_OUT)),
  footer('footer-mark', 'viewport', 'Logo & branding', 'Footer mark swing-in', 'The footer brand mark swings into place', pop(0.5, -30, 3), opt(760, 140, EASE_CINEMA)),
  footer('footer-tagline', 'viewport', 'Typography', 'Footer tagline rise', 'The footer tagline rises under the brand name', rise(10), opt(640, 220, EASE_OUT)),
  footer('footer-line', 'viewport', 'Typography', 'Footer line rise', 'The footer description rises into place', rise(14, 2), opt(700, 280, EASE_OUT)),
  footer('footer-col', 'viewport', 'Navigation transition', 'Footer columns rise', 'The three footer link columns rise in sequence', rise(18), opt(700, 340, EASE_OUT, 100)),
  footer('footer-link', 'viewport', 'Navigation transition', 'Footer links cascade', 'The footer links rise in a soft cascade down the columns', rise(8), opt(600, 480, EASE_OUT, 30)),
  footer('footer-rule', 'viewport', 'Typography', 'Footer rule extend', 'The gold divider line extends from the left', stretchX(0.05), opt(900, 300, EASE_CINEMA)),
  footer('footer-bottom', 'viewport', 'Typography', 'Footer bottom fade', 'The copyright row fades in at the bottom', fade(0, 1), opt(800, 620, EASE_OUT)),
  footer('footer-mark', 'loop', 'Logo & branding', 'Footer mark glow', 'The glow behind the footer mark pulses gently', glowLoop(0.8, 1), opt(4200, 0, EASE_SOFT)),
  footer('footer-link', 'hover', 'Hover', 'Footer link nudge', 'Hovering a footer link nudges it to the right', glideX(3), opt(220, 0, EASE_OUT)),
  footer('footer-brand', 'hover', 'Hover', 'Footer brand lift', 'Hovering the footer brand lifts it slightly', lift(2, 1.02), opt(300, 0, EASE_OUT)),
  footer('footer-mark', 'hover', 'Hover', 'Footer mark hover growth', 'Hovering the footer mark enlarges it', grow(1.1), opt(320, 0, EASE_OUT)),
  footer('footer-link', 'focus', 'Focus', 'Footer link focus glow', 'Keyboard focus adds a soft gold glow to the footer link', focusGlow(1.03, 8, 0.4), opt(240, 0, EASE_OUT)),
]

export const LANDING_MOTION_SEEDS_C: MotionSeed[] = [
  ...maitronxSeeds,
  ...finalSeeds,
  ...footerSeeds,
]
