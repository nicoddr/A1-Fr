---
name: Atelier Français A1.1
description: Outremer Navy and Porcelain French language atelier built around Édito A1's 5-stage teacher-led lessons and dual-speed audio.
colors:
  primary: "#1d4ed8"
  primary-hover: "#1e40af"
  primary-tint: "#eff6ff"
  primary-border: "#bfdbfe"
  secondary-jade: "#0f766e"
  secondary-jade-hover: "#115e59"
  secondary-jade-tint: "#f0fdfa"
  secondary-jade-border: "#99f6e4"
  rail-outremer: "#10233e"
  rail-surface: "#183052"
  rail-active-frost: "#1e3a5f"
  rail-border: "#223e66"
  rail-ink: "#f8fafc"
  rail-ink-muted: "#b6c8e0"
  porcelain-workspace: "#f8fafc"
  surface-white: "#ffffff"
  surface-subtle: "#f1f5f9"
  border-hairline: "#e2e8f0"
  border-strong: "#cbd5e1"
  ink-primary: "#0f172a"
  ink-secondary: "#475569"
  ink-muted: "#64748b"
  emerald-pass: "#15803d"
  emerald-tint: "#f0fdf4"
  emerald-border: "#bbf7d0"
  rose-correction: "#be123c"
  rose-tint: "#fff1f2"
  rose-border: "#fecdd3"
  amber-culture: "#92400e"
  amber-tint: "#fffbeb"
  amber-border: "#fde68a"
typography:
  display:
    fontFamily: "'Hanken Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1.65rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "'Hanken Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  body:
    fontFamily: "'Hanken Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  mono:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.86em"
    fontWeight: 400
    letterSpacing: "-0.01em"
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
  pill: "9999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "24px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.sm}"
    padding: "8px 15px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-jade:
    backgroundColor: "{colors.secondary-jade}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.sm}"
    padding: "8px 15px"
  button-outline:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    padding: "8px 15px"
  stage-pill-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  audio-mini-slow:
    backgroundColor: "{colors.secondary-jade-tint}"
    textColor: "{colors.secondary-jade}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  card-surface:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "18px 20px"
---

# Design System: Atelier Français A1.1

## Overview

**Creative North Star: "Outremer & Porcelain French Atelier"**

Atelier Français A1.1 treats adult beginner French study like a calm, high-clarity private tutor desk rather than a gamified mobile quiz. An Outremer Navy curriculum rail anchors navigation across Units 0–4 while the main workspace keeps French text, IPA phonetics, dual-speed audio transport, and Édito workbook drills crisp on porcelain-white surfaces.

Every color and typographic choice exists to serve comprehension: Cobalt leads primary study actions and Normal `1×` native speech, while Verdigris Jade is reserved strictly for Slow `0.75×` / `0.6×` teacher speech and pronunciation/liaison cues so learners immediately separate fast spoken flow from slow phonetic breakdowns.

**Key Characteristics:**
- Deep Outremer Navy navigation rail paired with a porcelain study workspace and crisp hairline card borders
- Strict semantic separation between Normal `1×` audio (Cobalt) and Slow `0.75×` / `0.6×` teacher audio & phonetics (Verdigris Jade)
- Self-hosted variable typography (`Hanken Grotesk` + `JetBrains Mono`) engineered for full French diacritics and IPA readability offline
- Adult operate-mode structure with zero cartoon mascots, zero streak anxiety, zero eyebrow kickers, and zero one-sided accent stripes

## Colors

A light-ground workspace tinted in cool porcelain pairs with an Outremer Navy navigation rail and four strict functional accents.

### Primary
- **Cobalt Action Blue** (`{colors.primary}`): Drives primary progression buttons, the active lesson stage pill, `Normal 1×` audio play/active highlights, `Beyond Duolingo` teacher callouts, and answer hints. Hover shifts to **Deep Cobalt** (`{colors.primary-hover}`), with **Cobalt Ice** (`{colors.primary-tint}`) and **Cobalt Border** (`{colors.primary-border}`) framing active dialogue lines and helper boxes.

### Secondary
- **Verdigris Slow-Voice Jade** (`{colors.secondary-jade}`): Reserved exclusively for `Lent 0.75×` / `0.6×` slow teacher playback, liaison link arcs (`‿`), phonetic badges, and IPA transcriptions, paired with **Jade Wash** (`{colors.secondary-jade-tint}`) and **Jade Edge** (`{colors.secondary-jade-border}`).

### Tertiary
- **Forest Emerald** (`{colors.emerald-pass}`) & **Burgundy Rose** (`{colors.rose-correction}`): Reserved strictly for verified exercise validation (correct Corrigé passes vs. gentle correction banners), plus muted **Amber Culture** (`{colors.amber-culture}`) on cultural insight panels.

### Neutral
- **Outremer Navy** (`{colors.rail-outremer}`): Anchors the fixed 272px syllabus rail with **Navy Surface** (`{colors.rail-surface}`), **Frost Selection** (`{colors.rail-active-frost}`), and **Ice Slate Muted Ink** (`{colors.rail-ink-muted}`).
- **Porcelain Ground** (`{colors.porcelain-workspace}`), **Crisp White** (`{colors.surface-white}`), and **Cool Slate Subtle** (`{colors.surface-subtle}`) layer the main reading and exercise surfaces with **Ink Primary** (`{colors.ink-primary}`), **Ink Secondary** (`{colors.ink-secondary}`), and **Hairline Border** (`{colors.border-hairline}`).

**The Dual-Speed Semantic Rule.** Normal-speed native French uses Cobalt; slow teacher speech and phonetic/liaison cues use Verdigris Jade. Neither hue decorates unrelated chrome.

## Typography

**Display & Body Font:** Self-hosted `Hanken Grotesk` (`public/fonts/hanken-grotesk-*.woff2`, weights 400–700 normal and italic across Latin and Latin-Extended diacritics)
**Mono Font:** Self-hosted `JetBrains Mono` (`public/fonts/jetbrains-mono-*.woff2`, weights 400–600)

**Character:** Workhorse humanist grotesk sans keeps accents (`é, è, ê, ç, œ`) unambiguous across dense bilingual French/English interfaces while monospace serves exclusively for IPA notation and tabular audio timestamps.

### Hierarchy
- **Display** (700, 1.65rem, line-height 1.2, tracking -0.025em): Overview main heading (`Édito A1.1 — Structured French Atelier`).
- **Headline** (700, 1.35rem, line-height 1.2, tracking -0.025em): Active lesson French title inside `.lesson-header`.
- **Body** (400–500, 15px, line-height 1.55): Explanations, dialogues (`1.05rem`), and exercise prompts kept within readable measure.
- **Label / Phonetics** (600, 0.76rem–0.86rem): Stage stepper pills, speaker tags, IPA strings, and `tabular-nums` timers.

**The Zero-Kicker Rule.** Headings lead on their own weight; lesson/unit metadata badges and book page references always sit cleanly below the heading, never above as eyebrow kickers.

## Layout

Desktop displays a fixed 272px Outremer Navy curriculum rail alongside a fluid workspace centered to `920px` max content width with `24px 28px 64px` padding (`max-width: 960px` collapses the rail into an off-canvas drawer paired with a 49px sticky top bar and `>= 40px` touch targets).

Spacing tightens inside coupled controls (`6px`–`10px` gaps in pill groups, `12px 16px` inside compact strips) and breathes between cards (`16px`–`20px` stack gaps). Inside `Écoute & Découverte`, `.lesson-header` scrolls naturally (`position: static`) so `.dialogue-sticky-strip` pins cleanly at `top: 12px` desktop (`64px` mobile) without overlap.

## Elevation & Depth

Surfaces sit flat by default and communicate grouping via hairline `1px` borders (`#e2e8f0` and `#cbd5e1`). Depth appears strictly as subtle soft directional shadows on interactive focus overlays: sticky audio strip (`0 2px 6px -1px rgba(15, 23, 42, 0.06)`), active dialogue card lift, and the slide-over Reference Toolbox drawer (`-12px 0 32px -8px rgba(15, 23, 42, 0.16)`).

**The Hairline-Over-Drop-Shadow Rule.** Cards and callouts never stack heavy shadows or one-sided border stripes; every panel uses a clean full `1px` border and light tonal wash.

## Shapes

Three restrained corner radii organize hierarchy: tight `6px` (`--radius-sm`) on action buttons, accent keys, and form inputs; medium `10px` (`--radius-md`) on content cards, dialogue rows, and callout boxes; `14px` (`--radius-lg`) on hero overview resume containers; and `9999px` pills (`--radius-pill`) on stage steppers, audio chips, and status badges.

## Components

### Buttons & Mini Audio Pills
- **Shape:** Standard actions use `6px` radius (`8px 15px` padding); compact audio triggers (`1×` Cobalt / `0.75×` Jade) use `9999px` pills (`4px 10px` padding, expanding to `>= 40px` height on `<= 960px` mobile screens).
- **States:** Explicit hover, active playback fill inversion, disabled `0.5` opacity, and 2px Cobalt `:focus-visible` outlines.

### Synced Dual-Speed Teacher Script Strip (Signature Component)
- **Layout:** Sticky `.dialogue-sticky-strip` housing the Play/Replay transport, current speaker line, interactive progress scrubber, `Normal 1×` / `Lent 0.75×` / `0.6×` segmented speed selector, and four reveal chips (`Blind Listen`, `Show French`, `Liaison & Silent Letters`, `Show English`).
- **Behavior:** Toggling speeds switches seamlessly between normal and slow neural MP3s while preserving the currently active dialogue line. Silent letters render in full-contrast `--ink-secondary` (`#475569`) with a subtle dotted underline (`.silent-letter`), while liaisons link words with a Jade `‿` arc (`.liaison-arc`).

### Cards & Callouts
- **Container:** `#FFFFFF` background, `1px solid #e2e8f0` border, `10px` radius, `18px 20px` padding.
- **Teaching Callouts:** Full `1px` Cobalt or subtle Amber borders paired with a leading icon badge—never a one-sided vertical stripe.

### Exercise Inputs & Accent Bar
- **Style:** Clean `6px` bordered text inputs paired with a clickable French diacritic bar (`é è ê ë à â ç ù û î ï ô œ ’`) inserting directly at cursor position, shifting border/background cleanly to `--emerald` or `--rose` on submission.

### Navigation & Slide-Over Reference Drawer
- **Curriculum Rail:** `272px` fixed Outremer Navy rail with live syllabus progress meter, single-line unit headers (`pp.` non-breaking pagination), and bottom `Reference Toolbox` drawer trigger (`560px` slide-over sheet for Alphabet, Numbers, Verbs, Grammar, and Saved Phrases).

## Do's and Don'ts

### Do:
- **Do** keep `Normal 1×` controls and primary actions in Cobalt (`#1d4ed8`) and reserve Verdigris Jade (`#0f766e`) strictly for slow `0.75×`/`0.6×` audio, phonetics, and liaison hints.
- **Do** format silent letters at >=4.5:1 contrast (`#475569` + dotted underline) rather than low-opacity fading.
- **Do** keep full `1px` borders on cards and callouts, paired with clean SVG icons from `lucide-react`.
- **Do** load all typography from self-hosted `/fonts/*.woff2` assets so offline study matches online rendering identically.

### Don't:
- **Don't** place eyebrow kickers above headings, gradient text treatments, or hard offset `box-shadow` blocks anywhere in the workspace.
- **Don't** use one-sided `4px` left border stripes on rounded cards or callout boxes.
- **Don't** substitute Unicode emojis for UI icons or wrap `.lesson-header` as a second sticky stack over `.dialogue-sticky-strip`.
