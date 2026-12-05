# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: React 19 + Vite + TypeScript + semantic CSS custom properties (static SPA + pre-generated dual-speed MP3 audio, runs via local dev server or any static host)

## Users

- **Primary learner:** Adult beginner (~30yo woman) transitioning from Duolingo to structured, teacher-led French A1.1 lessons she can study independently in 15–20 minute sessions.
- **Secondary companion / creator:** Nico, a native French speaker with a busy schedule, who shares occasional 2-minute real-life practice prompts with her after she completes a lesson.

## Product Purpose

Turn the official **Édito A1 (2e édition)** *Méthode de français* and *Cahier d'activités* into calm, guided, teacher-led interactive lessons for FR A1.1 (Unité 0 through Unité 4). Each lesson provides English teacher explanations, authentic book exercises with gentle corrective feedback, and synchronized Normal (1×) and Slow (0.75×) multi-voice French audio so an adult beginner learns *how* French works rather than drilling disconnected phrases.

## Positioning

Unlike gamified streak-chasing apps (Duolingo) that drill isolated translations without phonetic or grammatical explanation, **Atelier Français A1.1** acts like a patient private tutor sitting beside the student with the real Édito A1 textbook and workbook—pairing line-synced normal and slow French audio, liaison and silent-letter visibility, structured book exercises checked against the *Corrigés*, and a low-pressure "Practice with Nico" conversation prompt at the end of every lesson.

## Operating Context

- Desktop or mobile web study at home or on the go, typically in 15–20 minute focus blocks.
- Built directly from two source PDFs in the workspace (`Édito A1 méthode de français - 2e edition` and `Edito A1 Cahier dactivites`), including the Cahier's *Transcriptions* and *Corrigés*.
- Runs fully offline/locally once built with pre-generated static MP3 assets under `public/audio/` and browser `localStorage` persistence (`atelier-fr-a11-progress-v1`).

## Capabilities and Constraints

- **Scope & Curriculum (delegated assumption):** 5 units, 15 full lessons covering **Unité 0 (*Bienvenue !*)** through **Unité 4 (*C'est où ?*)** (CEFR FR A1.1), ordered sequentially with clear book page citations (`Méthode p. X · Cahier p. Y`).
- **Instruction Language (delegated assumption):** Clear, warm adult English for teacher explanations and feedback, paired with authentic French dialogues, examples, and instructions.
- **Dual-Speed Multi-Voice Audio:** Every dialogue, vocabulary example, listening exercise, speaking drill, and reference table item has both `normal` (`1×`) and `slow` (`0.75×`, `edge-tts` `-28%`) French neural audio MP3s (`fr-FR-YvetteNeural`, `fr-FR-YvesNeural`, `fr-BE-CharlineNeural`, `fr-BE-GerardNeural`, `fr-CH-ArianeNeural`, `fr-CH-FabriceNeural`). Multi-line dialogues preserve the exact active line when switching speeds.
- **Interactive Exercise Engine:** Supports listening comprehension (`listening-choice`), pair matching (`match-pairs`), accented fill-in-the-blank (`fill-blank` with cursor-aware French accent bar `é è ê ë à â ç ù û î ï ô œ`), multiple choice (`multiple-choice`), and category sorting (`sort-categories`), with hints (*Indice du prof*) and explanations from the *Corrigés*.
- **Speaking Studio:** Listen-and-repeat drills with optional browser `MediaRecorder` playback comparison, a 3-turn guided roleplay, and a "Practice with Nico (2 min)" prompt per lesson.
- **Reference Toolbox Drawer:** Always-accessible slide-over drawer with interactive Alphabet A–Z, Numbers 0–100 checkpoints, Essential A1.1 Verbs, and Quick Grammar/Liaison cheatsheets.

## Brand Commitments

- Name: **Atelier Français A1.1**
- Tone: Warm, encouraging, adult, clear—an experienced Alliance Française tutor, never condescending or cartoonish.
- Explicitly no gamified clutter: no cartoon mascots, hearts, streak anxiety, or confetti spam.

## Evidence on Hand

- `Édito A1 méthode de français - 2e edition ( etc.) (z-library.sk, 1lib.sk, z-lib.sk).pdf` (workspace root, 194 pages)
- `Edito A1 Cahier dactivites (Édito A1 Cahier dactivités) ( etc.) (z-library.sk, 1lib.sk, z-lib.sk).pdf` (workspace root, 147 pages, includes *Transcriptions* p. 129–135 and *Corrigés* p. 136–146)
- Note on official audio: The PDFs reference external `didierfle.app` audio without embedding MP3s; local neural TTS audio is synthesized from the exact book texts and transcripts.

## Product Principles

1. **Teach the why, not just the test:** Explain silent letters, liaisons, register (*tu* vs. *vous*), and grammar logic in plain English before drilling.
2. **Respect an adult learner's time and taste:** Calm, editorial utility where audio, script, notes, and exercises stay uncluttered and immediately actionable.
3. **Never trap a learner in speed or spelling:** Instant switching between Normal and Slow audio on the exact line, plus one-click French accent keys and gentle hints on errors.
4. **Bridge solo study to real life:** Close every lesson with spoken repetition and a 2-minute real-world prompt for speaking French with Nico.

## Accessibility & Inclusion

- Keyboard navigable audio controls and stage tabs; clear focus rings, contrast-compliant semantic states (correct/incorrect/hint/active-line), and graceful degradation if microphone access is unavailable.
