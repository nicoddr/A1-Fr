#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SRC_DATA = path.join(ROOT, 'src', 'data');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio');
const TIMINGS_PATH = path.join(SRC_DATA, 'audioTimings.json');

const VALID_VOICES = new Set([
  'yvette',
  'yves',
  'charline',
  'gerard',
  'ariane',
  'fabrice',
]);

const AUDIO_ID_RE = /^[a-z0-9_]+$/;
const PUA_CHAR_RE = /[\uE000-\uF8FF]/;
const EURO_DOT_RE = /€\s+\./;
const STRAY_EQUALS_IN_WORD_RE = /[A-Za-zÀ-ÿ]=[A-Za-zÀ-ÿ]/;
const BROKEN_APOSTROPHE_SPACE_RE = /(?:^|[\s(])(?:l|d|j|m|t|s|c|n|qu)['’]\s+[A-Za-zÀ-ÿ]/i;
const SPACED_LETTERS_RE = /(?:^|\s)(?:[a-zà-ÿ]\s){4,}[a-zà-ÿ](?:\s|$)/;

const tsModuleCache = new Map();

function loadTsModule(filePath) {
  const absPath = path.resolve(filePath);
  if (tsModuleCache.has(absPath)) {
    return tsModuleCache.get(absPath);
  }
  if (!fs.existsSync(absPath)) {
    throw new Error(`Missing TypeScript file: ${absPath}`);
  }
  const source = fs.readFileSync(absPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
      resolveJsonModule: true,
      isolatedModules: true,
    },
  });

  const moduleObj = { exports: {} };
  tsModuleCache.set(absPath, moduleObj.exports);

  const nodeRequire = createRequire(absPath);
  const customRequire = (specifier) => {
    if (specifier.startsWith('.')) {
      const base = path.resolve(path.dirname(absPath), specifier);
      const candidates = [
        base,
        `${base}.ts`,
        `${base}.tsx`,
        `${base}.js`,
        `${base}.json`,
        path.join(base, 'index.ts'),
      ];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          if (candidate.endsWith('.json')) {
            return JSON.parse(fs.readFileSync(candidate, 'utf8'));
          }
          if (candidate.endsWith('.ts') || candidate.endsWith('.tsx')) {
            return loadTsModule(candidate);
          }
          return nodeRequire(candidate);
        }
      }
    }
    return nodeRequire(specifier);
  };

  const wrapper = `(function(exports, require, module, __filename, __dirname) {\n${transpiled.outputText}\n})`;
  const fn = vm.runInThisContext(wrapper, { filename: absPath });
  fn(moduleObj.exports, customRequire, moduleObj, absPath, path.dirname(absPath));
  tsModuleCache.set(absPath, moduleObj.exports);
  return moduleObj.exports;
}

function loadAllData() {
  const unitFiles = [
    { file: path.join(SRC_DATA, 'unit0.ts'), exportName: 'unit0', expectedNumber: 0 },
    { file: path.join(SRC_DATA, 'unit1.ts'), exportName: 'unit1', expectedNumber: 1 },
    { file: path.join(SRC_DATA, 'unit2.ts'), exportName: 'unit2', expectedNumber: 2 },
    { file: path.join(SRC_DATA, 'unit3.ts'), exportName: 'unit3', expectedNumber: 3 },
    { file: path.join(SRC_DATA, 'unit4.ts'), exportName: 'unit4', expectedNumber: 4 },
  ];

  const units = [];
  for (const spec of unitFiles) {
    const mod = loadTsModule(spec.file);
    const unit = mod[spec.exportName];
    if (!unit) {
      throw new Error(`${path.relative(ROOT, spec.file)} does not export '${spec.exportName}'`);
    }
    units.push({ unit, file: spec.file, expectedNumber: spec.expectedNumber });
  }

  const refFile = path.join(SRC_DATA, 'reference.ts');
  const refMod = loadTsModule(refFile);
  const reference = refMod.REFERENCE_DATA;
  if (!reference) {
    throw new Error(`src/data/reference.ts does not export 'REFERENCE_DATA'`);
  }

  return { units, reference };
}

function collectAudioJobs(units, reference) {
  const singleClips = [];
  const dialogues = [];
  const audioRefs = [];

  const addSingle = (audioId, text, voice, location) => {
    audioRefs.push({ audioId, text, voice, kind: 'single', location });
    singleClips.push({
      audioId,
      text: typeof text === 'string' ? text.trim() : '',
      voice: voice || 'yvette',
      location,
    });
  };

  for (const { unit } of units) {
    const lessons = Array.isArray(unit.lessons) ? unit.lessons : [];
    for (const lesson of lessons) {
      const locPrefix = `${unit.id || `u${unit.number}`}/${lesson.id || '?'}`;
      const dlg = lesson.dialogue;
      if (dlg) {
        const lines = Array.isArray(dlg.lines) ? dlg.lines : [];
        audioRefs.push({
          audioId: dlg.audioId,
          text: lines.map((l) => l.fr).join(' '),
          voice: 'yvette',
          kind: 'dialogue',
          location: `${locPrefix}.dialogue`,
        });
        dialogues.push({
          audioId: dlg.audioId,
          dialogueId: dlg.id,
          location: `${locPrefix}.dialogue`,
          lines: lines.map((l) => ({
            id: l.id,
            text: typeof l.fr === 'string' ? l.fr.trim() : '',
            voice: l.voice || 'yvette',
          })),
        });

        for (const [idx, mc] of (dlg.comprehension || []).entries()) {
          if (mc.audioId) {
            addSingle(
              mc.audioId,
              mc.audioText,
              mc.audioVoice,
              `${locPrefix}.dialogue.comprehension[${idx}]`,
            );
          }
        }
      }

      for (const [nIdx, note] of (lesson.teacherNotes || []).entries()) {
        if (note.table && Array.isArray(note.table.rows)) {
          for (const [rIdx, row] of note.table.rows.entries()) {
            if (row.audioId) {
              addSingle(
                row.audioId,
                row.audioText,
                row.audioVoice,
                `${locPrefix}.teacherNotes[${nIdx}].table.rows[${rIdx}]`,
              );
            }
          }
        }
        for (const [eIdx, ex] of (note.examples || []).entries()) {
          addSingle(
            ex.audioId,
            ex.fr,
            ex.audioVoice,
            `${locPrefix}.teacherNotes[${nIdx}].examples[${eIdx}]`,
          );
        }
      }

      for (const [exIdx, ex] of (lesson.exercises || []).entries()) {
        const exLoc = `${locPrefix}.exercises[${exIdx}](${ex.id || ex.kind})`;
        if (ex.kind === 'listening-choice') {
          for (const [iIdx, item] of (ex.items || []).entries()) {
            addSingle(item.audioId, item.audioText, item.audioVoice, `${exLoc}.items[${iIdx}]`);
          }
        } else if (ex.kind === 'match-pairs') {
          for (const [pIdx, pair] of (ex.pairs || []).entries()) {
            if (pair.leftAudioId) {
              addSingle(
                pair.leftAudioId,
                pair.leftAudioText ?? pair.left,
                pair.leftAudioVoice,
                `${exLoc}.pairs[${pIdx}]`,
              );
            }
          }
        } else if (ex.kind === 'fill-blank' || ex.kind === 'multiple-choice') {
          for (const [iIdx, item] of (ex.items || []).entries()) {
            if (item.audioId) {
              addSingle(item.audioId, item.audioText, item.audioVoice, `${exLoc}.items[${iIdx}]`);
            }
          }
        } else if (ex.kind === 'sort-categories') {
          for (const [iIdx, item] of (ex.items || []).entries()) {
            if (item.audioId) {
              addSingle(item.audioId, item.text, item.audioVoice, `${exLoc}.items[${iIdx}]`);
            }
          }
        }
      }

      if (lesson.speaking) {
        for (const [dIdx, drill] of (lesson.speaking.repeatDrills || []).entries()) {
          addSingle(
            drill.audioId,
            drill.fr,
            drill.audioVoice,
            `${locPrefix}.speaking.repeatDrills[${dIdx}]`,
          );
        }
        if (lesson.speaking.roleplay && Array.isArray(lesson.speaking.roleplay.turns)) {
          for (const [tIdx, turn] of lesson.speaking.roleplay.turns.entries()) {
            addSingle(
              turn.partnerAudioId,
              turn.partnerLineFr,
              turn.partnerVoice,
              `${locPrefix}.speaking.roleplay.turns[${tIdx}].partner`,
            );
            addSingle(
              turn.modelAnswerAudioId,
              turn.modelAnswerFr,
              turn.modelAnswerVoice,
              `${locPrefix}.speaking.roleplay.turns[${tIdx}].modelAnswer`,
            );
          }
        }
        if (
          lesson.speaking.practiceWithNico &&
          Array.isArray(lesson.speaking.practiceWithNico.prompts)
        ) {
          for (const [pIdx, p] of lesson.speaking.practiceWithNico.prompts.entries()) {
            if (p.audioId) {
              addSingle(
                p.audioId,
                p.fr,
                p.audioVoice,
                `${locPrefix}.speaking.practiceWithNico.prompts[${pIdx}]`,
              );
            }
          }
        }
      }
    }
  }

  for (const [idx, item] of (reference.alphabet || []).entries()) {
    addSingle(item.audioId, item.audioText, 'yvette', `reference.alphabet[${idx}]`);
  }
  for (const [idx, item] of (reference.numbers || []).entries()) {
    addSingle(item.audioId, item.fr, 'yvette', `reference.numbers[${idx}]`);
  }
  for (const [vIdx, verb] of (reference.verbs || []).entries()) {
    addSingle(verb.audioId, verb.audioText, 'yvette', `reference.verbs[${vIdx}]`);
    for (const [fIdx, form] of (verb.forms || []).entries()) {
      addSingle(form.audioId, form.fullFr, 'yvette', `reference.verbs[${vIdx}].forms[${fIdx}]`);
    }
  }
  for (const [rIdx, rule] of (reference.grammarQuickRules || []).entries()) {
    for (const [eIdx, ex] of (rule.examples || []).entries()) {
      addSingle(
        ex.audioId,
        ex.fr,
        'yvette',
        `reference.grammarQuickRules[${rIdx}].examples[${eIdx}]`,
      );
    }
  }

  return { singleClips, dialogues, audioRefs };
}

function checkFrenchText(errors, str, location, { allowMarkup = false } = {}) {
  if (typeof str !== 'string' || !str.trim()) {
    errors.push(`${location}: empty or non-string French text`);
    return;
  }
  if (PUA_CHAR_RE.test(str)) {
    errors.push(`${location}: contains PUA/OCR artifact char in "${str}"`);
  }
  if (EURO_DOT_RE.test(str)) {
    errors.push(`${location}: contains '€ .' OCR artifact in "${str}"`);
  }
  if (STRAY_EQUALS_IN_WORD_RE.test(str)) {
    errors.push(`${location}: contains stray '=' inside word in "${str}"`);
  }
  if (BROKEN_APOSTROPHE_SPACE_RE.test(str)) {
    errors.push(`${location}: contains broken space after apostrophe in "${str}"`);
  }
  if (SPACED_LETTERS_RE.test(str)) {
    errors.push(`${location}: contains spaced-out letters OCR artifact in "${str}"`);
  }
  if (!allowMarkup && (/[{}]/.test(str) || str.includes('‿'))) {
    errors.push(`${location}: plain French field contains liaison markup ({} or ‿): "${str}"`);
  }
  if (allowMarkup) {
    let depth = 0;
    for (const ch of str) {
      if (ch === '{') depth += 1;
      else if (ch === '}') depth -= 1;
      if (depth < 0 || depth > 1) {
        errors.push(`${location}: malformed brace nesting in liaisonMarkup: "${str}"`);
        break;
      }
    }
    if (depth !== 0) {
      errors.push(`${location}: unclosed '{' in liaisonMarkup: "${str}"`);
    }
  }
}

function checkGenericOcr(errors, str, location) {
  if (typeof str !== 'string') return;
  if (PUA_CHAR_RE.test(str)) {
    errors.push(`${location}: contains PUA/OCR artifact char in "${str}"`);
  }
  if (EURO_DOT_RE.test(str)) {
    errors.push(`${location}: contains '€ .' OCR artifact in "${str}"`);
  }
  if (STRAY_EQUALS_IN_WORD_RE.test(str)) {
    errors.push(`${location}: contains stray '=' inside word in "${str}"`);
  }
}

function validateMultipleChoiceItem(errors, item, location) {
  if (!item.prompt || typeof item.prompt !== 'string' || !item.prompt.trim()) {
    errors.push(`${location}: missing or empty prompt`);
  }
  validateChoiceFields(errors, item, location);
}

function validateChoiceFields(errors, item, location) {
  if (!Array.isArray(item.options) || item.options.length < 2) {
    errors.push(`${location}: options must have at least 2 choices`);
  } else {
    item.options.forEach((opt, idx) => {
      if (typeof opt !== 'string' || !opt.trim()) {
        errors.push(`${location}.options[${idx}]: empty option`);
      }
      checkGenericOcr(errors, opt, `${location}.options[${idx}]`);
    });
    if (
      !Number.isInteger(item.answerIndex) ||
      item.answerIndex < 0 ||
      item.answerIndex >= item.options.length
    ) {
      errors.push(
        `${location}: answerIndex (${item.answerIndex}) out of bounds [0..${item.options.length - 1}]`,
      );
    }
  }
  if (typeof item.hint !== 'string' || !item.hint.trim()) {
    errors.push(`${location}: empty hint`);
  }
  if (typeof item.feedback !== 'string' || !item.feedback.trim()) {
    errors.push(`${location}: empty feedback`);
  }
  checkGenericOcr(errors, item.hint, `${location}.hint`);
  checkGenericOcr(errors, item.feedback, `${location}.feedback`);
}

function verifyAll() {
  const errors = [];
  const warnings = [];

  const { units, reference } = loadAllData();

  // Check src/data/index.ts loads cleanly and exports UNITS, REFERENCE_DATA, findLessonById
  try {
    const idxMod = loadTsModule(path.join(SRC_DATA, 'index.ts'));
    if (!Array.isArray(idxMod.UNITS) || idxMod.UNITS.length !== 5) {
      errors.push(
        `src/data/index.ts: UNITS must be an array of 5 units (got ${
          Array.isArray(idxMod.UNITS) ? idxMod.UNITS.length : typeof idxMod.UNITS
        })`,
      );
    }
    if (!idxMod.REFERENCE_DATA) {
      errors.push(`src/data/index.ts: missing REFERENCE_DATA export`);
    }
    if (typeof idxMod.findLessonById !== 'function') {
      errors.push(`src/data/index.ts: missing findLessonById function export`);
    }
  } catch (err) {
    errors.push(`src/data/index.ts failed to load: ${err.message}`);
  }

  // Unit & lesson structure checks
  const seenUnitIds = new Set();
  const seenLessonIds = new Set();
  let totalLessons = 0;

  for (const { unit, expectedNumber } of units) {
    if (unit.number !== expectedNumber) {
      errors.push(`Unit ${unit.id}: expected number ${expectedNumber}, got ${unit.number}`);
    }
    if (!unit.id || seenUnitIds.has(unit.id)) {
      errors.push(`Duplicate or empty unit.id: "${unit.id}"`);
    }
    seenUnitIds.add(unit.id);

    if (!Array.isArray(unit.lessons) || unit.lessons.length !== 3) {
      errors.push(
        `Unit ${unit.id}: expected 3 lessons, got ${
          Array.isArray(unit.lessons) ? unit.lessons.length : 0
        }`,
      );
    }

    for (const lesson of unit.lessons || []) {
      totalLessons += 1;
      if (!lesson.id || seenLessonIds.has(lesson.id)) {
        errors.push(`Duplicate or empty lesson.id: "${lesson.id}"`);
      }
      seenLessonIds.add(lesson.id);

      const lLoc = `${unit.id}/${lesson.id}`;
      checkGenericOcr(errors, lesson.titleFr, `${lLoc}.titleFr`);
      checkGenericOcr(errors, lesson.titleEn, `${lLoc}.titleEn`);

      // Dialogue checks
      const dlg = lesson.dialogue;
      if (!dlg || !Array.isArray(dlg.lines) || dlg.lines.length === 0) {
        errors.push(`${lLoc}: dialogue missing or has 0 lines`);
      } else {
        const seenLineIds = new Set();
        for (const [idx, line] of dlg.lines.entries()) {
          const lineLoc = `${lLoc}.dialogue.lines[${idx}]`;
          if (!line.id || seenLineIds.has(line.id)) {
            errors.push(`${lineLoc}: duplicate or empty line.id "${line.id}"`);
          }
          seenLineIds.add(line.id);
          if (!VALID_VOICES.has(line.voice)) {
            errors.push(`${lineLoc}: invalid voice "${line.voice}"`);
          }
          checkFrenchText(errors, line.fr, `${lineLoc}.fr`);
          if (line.liaisonMarkup !== undefined) {
            checkFrenchText(errors, line.liaisonMarkup, `${lineLoc}.liaisonMarkup`, {
              allowMarkup: true,
            });
          }
        }
        for (const [idx, mc] of (dlg.comprehension || []).entries()) {
          validateMultipleChoiceItem(errors, mc, `${lLoc}.dialogue.comprehension[${idx}]`);
          if (mc.audioVoice && !VALID_VOICES.has(mc.audioVoice)) {
            errors.push(`${lLoc}.dialogue.comprehension[${idx}]: invalid audioVoice "${mc.audioVoice}"`);
          }
        }
      }

      // Teacher notes checks
      if (!Array.isArray(lesson.teacherNotes) || lesson.teacherNotes.length === 0) {
        errors.push(`${lLoc}: missing teacherNotes`);
      } else {
        for (const [nIdx, note] of lesson.teacherNotes.entries()) {
          const nLoc = `${lLoc}.teacherNotes[${nIdx}]`;
          checkGenericOcr(errors, note.title, `${nLoc}.title`);
          checkGenericOcr(errors, note.explanation, `${nLoc}.explanation`);
          if (note.beyondDuolingo) {
            checkGenericOcr(errors, note.beyondDuolingo, `${nLoc}.beyondDuolingo`);
          }
          for (const [eIdx, ex] of (note.examples || []).entries()) {
            checkFrenchText(errors, ex.fr, `${nLoc}.examples[${eIdx}].fr`);
            if (ex.audioVoice && !VALID_VOICES.has(ex.audioVoice)) {
              errors.push(`${nLoc}.examples[${eIdx}]: invalid audioVoice "${ex.audioVoice}"`);
            }
          }
          if (note.table && Array.isArray(note.table.rows)) {
            for (const [rIdx, row] of note.table.rows.entries()) {
              if (row.audioId) {
                checkFrenchText(errors, row.audioText, `${nLoc}.table.rows[${rIdx}].audioText`);
                if (row.audioVoice && !VALID_VOICES.has(row.audioVoice)) {
                  errors.push(`${nLoc}.table.rows[${rIdx}]: invalid audioVoice "${row.audioVoice}"`);
                }
              }
            }
          }
        }
      }

      // Exercise checks
      if (!Array.isArray(lesson.exercises) || lesson.exercises.length === 0) {
        errors.push(`${lLoc}: missing exercises`);
      } else {
        for (const [exIdx, ex] of lesson.exercises.entries()) {
          const exLoc = `${lLoc}.exercises[${exIdx}](${ex.id || ex.kind})`;
          checkGenericOcr(errors, ex.instruction, `${exLoc}.instruction`);
          if (ex.kind === 'listening-choice') {
            if (!Array.isArray(ex.items) || ex.items.length === 0) {
              errors.push(`${exLoc}: no items`);
            }
            for (const [iIdx, item] of (ex.items || []).entries()) {
              checkFrenchText(errors, item.audioText, `${exLoc}.items[${iIdx}].audioText`);
              if (item.audioVoice && !VALID_VOICES.has(item.audioVoice)) {
                errors.push(`${exLoc}.items[${iIdx}]: invalid audioVoice "${item.audioVoice}"`);
              }
              validateChoiceFields(errors, item, `${exLoc}.items[${iIdx}]`);
            }
          } else if (ex.kind === 'multiple-choice') {
            if (!Array.isArray(ex.items) || ex.items.length === 0) {
              errors.push(`${exLoc}: no items`);
            }
            for (const [iIdx, item] of (ex.items || []).entries()) {
              validateMultipleChoiceItem(errors, item, `${exLoc}.items[${iIdx}]`);
              if (item.audioId) {
                checkFrenchText(errors, item.audioText, `${exLoc}.items[${iIdx}].audioText`);
              }
              if (item.audioVoice && !VALID_VOICES.has(item.audioVoice)) {
                errors.push(`${exLoc}.items[${iIdx}]: invalid audioVoice "${item.audioVoice}"`);
              }
            }
          } else if (ex.kind === 'fill-blank') {
            if (!Array.isArray(ex.items) || ex.items.length === 0) {
              errors.push(`${exLoc}: no items`);
            }
            for (const [iIdx, item] of (ex.items || []).entries()) {
              const iLoc = `${exLoc}.items[${iIdx}]`;
              if (!Array.isArray(item.answers) || item.answers.length === 0) {
                errors.push(`${iLoc}: answers must be a non-empty array`);
              } else {
                item.answers.forEach((ans, aIdx) => {
                  if (typeof ans !== 'string' || !ans.trim()) {
                    errors.push(`${iLoc}.answers[${aIdx}]: empty answer`);
                  }
                  checkGenericOcr(errors, ans, `${iLoc}.answers[${aIdx}]`);
                });
              }
              if (
                (!item.before || !item.before.trim()) &&
                (!item.after || !item.after.trim())
              ) {
                errors.push(`${iLoc}: both before and after are empty`);
              }
              checkGenericOcr(errors, item.before, `${iLoc}.before`);
              checkGenericOcr(errors, item.after, `${iLoc}.after`);
              if (typeof item.hint !== 'string' || !item.hint.trim()) {
                errors.push(`${iLoc}: empty hint`);
              }
              if (typeof item.feedback !== 'string' || !item.feedback.trim()) {
                errors.push(`${iLoc}: empty feedback`);
              }
              if (item.audioId) {
                checkFrenchText(errors, item.audioText, `${iLoc}.audioText`);
              }
              if (item.audioVoice && !VALID_VOICES.has(item.audioVoice)) {
                errors.push(`${iLoc}: invalid audioVoice "${item.audioVoice}"`);
              }
            }
          } else if (ex.kind === 'match-pairs') {
            if (!Array.isArray(ex.pairs) || ex.pairs.length < 2) {
              errors.push(`${exLoc}: match-pairs should have at least 2 pairs`);
            }
            for (const [pIdx, pair] of (ex.pairs || []).entries()) {
              const pLoc = `${exLoc}.pairs[${pIdx}]`;
              if (!pair.left || !pair.left.trim() || !pair.right || !pair.right.trim()) {
                errors.push(`${pLoc}: empty left or right`);
              }
              checkGenericOcr(errors, pair.left, `${pLoc}.left`);
              checkGenericOcr(errors, pair.right, `${pLoc}.right`);
              if (pair.leftAudioId) {
                checkFrenchText(
                  errors,
                  pair.leftAudioText ?? pair.left,
                  `${pLoc}.leftAudioText`,
                );
              }
              if (pair.leftAudioVoice && !VALID_VOICES.has(pair.leftAudioVoice)) {
                errors.push(`${pLoc}: invalid leftAudioVoice "${pair.leftAudioVoice}"`);
              }
            }
          } else if (ex.kind === 'sort-categories') {
            const catIds = new Set((ex.categories || []).map((c) => c.id));
            if (catIds.size < 2) {
              errors.push(`${exLoc}: sort-categories needs at least 2 categories`);
            }
            for (const [iIdx, item] of (ex.items || []).entries()) {
              const iLoc = `${exLoc}.items[${iIdx}]`;
              if (!item.text || !item.text.trim()) {
                errors.push(`${iLoc}: empty text`);
              }
              if (!catIds.has(item.categoryId)) {
                errors.push(`${iLoc}: unknown categoryId "${item.categoryId}"`);
              }
              if (typeof item.feedback !== 'string' || !item.feedback.trim()) {
                errors.push(`${iLoc}: empty feedback`);
              }
              checkGenericOcr(errors, item.text, `${iLoc}.text`);
              if (item.audioId) {
                checkFrenchText(errors, item.text, `${iLoc}.text`);
              }
              if (item.audioVoice && !VALID_VOICES.has(item.audioVoice)) {
                errors.push(`${iLoc}: invalid audioVoice "${item.audioVoice}"`);
              }
            }
          } else {
            errors.push(`${exLoc}: unknown exercise kind "${ex.kind}"`);
          }
        }
      }

      // Speaking checks
      if (!lesson.speaking) {
        errors.push(`${lLoc}: missing speaking section`);
      } else {
        for (const [dIdx, drill] of (lesson.speaking.repeatDrills || []).entries()) {
          checkFrenchText(errors, drill.fr, `${lLoc}.speaking.repeatDrills[${dIdx}].fr`);
          if (drill.audioVoice && !VALID_VOICES.has(drill.audioVoice)) {
            errors.push(`${lLoc}.speaking.repeatDrills[${dIdx}]: invalid audioVoice`);
          }
        }
        for (const [tIdx, turn] of (lesson.speaking.roleplay?.turns || []).entries()) {
          const tLoc = `${lLoc}.speaking.roleplay.turns[${tIdx}]`;
          checkFrenchText(errors, turn.partnerLineFr, `${tLoc}.partnerLineFr`);
          checkFrenchText(errors, turn.modelAnswerFr, `${tLoc}.modelAnswerFr`);
          if (turn.partnerVoice && !VALID_VOICES.has(turn.partnerVoice)) {
            errors.push(`${tLoc}: invalid partnerVoice`);
          }
          if (turn.modelAnswerVoice && !VALID_VOICES.has(turn.modelAnswerVoice)) {
            errors.push(`${tLoc}: invalid modelAnswerVoice`);
          }
        }
        for (const [pIdx, p] of (lesson.speaking.practiceWithNico?.prompts || []).entries()) {
          checkFrenchText(
            errors,
            p.fr,
            `${lLoc}.speaking.practiceWithNico.prompts[${pIdx}].fr`,
          );
          if (p.audioVoice && !VALID_VOICES.has(p.audioVoice)) {
            errors.push(`${lLoc}.speaking.practiceWithNico.prompts[${pIdx}]: invalid audioVoice`);
          }
        }
      }
    }
  }

  if (totalLessons !== 15) {
    errors.push(`Expected 15 total lessons across 5 units, got ${totalLessons}`);
  }

  // Reference checks
  if (!Array.isArray(reference.alphabet) || reference.alphabet.length !== 26) {
    errors.push(
      `reference.alphabet: expected 26 items, got ${
        Array.isArray(reference.alphabet) ? reference.alphabet.length : 0
      }`,
    );
  }
  if (!Array.isArray(reference.numbers) || reference.numbers.length === 0) {
    errors.push(`reference.numbers: must be non-empty`);
  }
  if (!Array.isArray(reference.verbs) || reference.verbs.length === 0) {
    errors.push(`reference.verbs: must be non-empty`);
  }
  if (!Array.isArray(reference.grammarQuickRules) || reference.grammarQuickRules.length === 0) {
    errors.push(`reference.grammarQuickRules: must be non-empty`);
  }

  // Collect & verify all audioIds, MP3 files, and audioTimings.json
  const { singleClips, dialogues, audioRefs } = collectAudioJobs(units, reference);
  const seenAudioIds = new Map();

  for (const ref of audioRefs) {
    if (!ref.audioId || typeof ref.audioId !== 'string') {
      errors.push(`${ref.location}: missing audioId`);
      continue;
    }
    if (!AUDIO_ID_RE.test(ref.audioId)) {
      errors.push(`${ref.location}: audioId "${ref.audioId}" must match /^[a-z0-9_]+$/`);
    }
    if (seenAudioIds.has(ref.audioId)) {
      errors.push(
        `Duplicate audioId "${ref.audioId}" at ${ref.location} (first seen at ${seenAudioIds.get(
          ref.audioId,
        )})`,
      );
    } else {
      seenAudioIds.set(ref.audioId, ref.location);
    }
    if (ref.voice && !VALID_VOICES.has(ref.voice)) {
      errors.push(`${ref.location}: invalid voice "${ref.voice}"`);
    }
    if (ref.kind === 'single') {
      checkFrenchText(errors, ref.text, `${ref.location} (audioId=${ref.audioId})`);
    }
  }

  // Verify MP3 files on disk
  let missingMp3Count = 0;
  let smallMp3Count = 0;
  for (const id of seenAudioIds.keys()) {
    for (const suffix of ['normal', 'slow']) {
      const mp3Path = path.join(AUDIO_DIR, `${id}_${suffix}.mp3`);
      if (!fs.existsSync(mp3Path)) {
        missingMp3Count += 1;
        errors.push(`Missing MP3: public/audio/${id}_${suffix}.mp3`);
      } else {
        const size = fs.statSync(mp3Path).size;
        if (size <= 1000) {
          smallMp3Count += 1;
          errors.push(`MP3 too small (${size} bytes <= 1000): public/audio/${id}_${suffix}.mp3`);
        }
      }
    }
  }

  // Verify audioTimings.json
  let timings = {};
  if (!fs.existsSync(TIMINGS_PATH)) {
    errors.push(`Missing src/data/audioTimings.json`);
  } else {
    try {
      timings = JSON.parse(fs.readFileSync(TIMINGS_PATH, 'utf8'));
    } catch (err) {
      errors.push(`Invalid JSON in src/data/audioTimings.json: ${err.message}`);
    }
  }

  for (const clip of singleClips) {
    const entry = timings[clip.audioId];
    if (!entry) {
      errors.push(`audioTimings.json missing single clip "${clip.audioId}"`);
      continue;
    }
    if (typeof entry.normalDuration !== 'number' || entry.normalDuration <= 0) {
      errors.push(`audioTimings.json "${clip.audioId}": invalid normalDuration`);
    }
    if (typeof entry.slowDuration !== 'number' || entry.slowDuration <= 0) {
      errors.push(`audioTimings.json "${clip.audioId}": invalid slowDuration`);
    }
  }

  for (const dlg of dialogues) {
    const entry = timings[dlg.audioId];
    if (!entry) {
      errors.push(`audioTimings.json missing dialogue "${dlg.audioId}"`);
      continue;
    }
    if (typeof entry.normalDuration !== 'number' || entry.normalDuration <= 0) {
      errors.push(`audioTimings.json "${dlg.audioId}": invalid normalDuration`);
    }
    if (typeof entry.slowDuration !== 'number' || entry.slowDuration <= 0) {
      errors.push(`audioTimings.json "${dlg.audioId}": invalid slowDuration`);
    }
    if (!Array.isArray(entry.lines) || entry.lines.length !== dlg.lines.length) {
      errors.push(
        `audioTimings.json "${dlg.audioId}": expected ${dlg.lines.length} line timings, got ${
          Array.isArray(entry.lines) ? entry.lines.length : 0
        }`,
      );
      continue;
    }

    let prevNormalEnd = 0;
    let prevSlowEnd = 0;
    for (let i = 0; i < dlg.lines.length; i += 1) {
      const expectedLine = dlg.lines[i];
      const t = entry.lines[i];
      if (t.lineId !== expectedLine.id) {
        errors.push(
          `audioTimings.json "${dlg.audioId}" line[${i}]: expected lineId "${expectedLine.id}", got "${t.lineId}"`,
        );
      }
      if (
        typeof t.normalStart !== 'number' ||
        typeof t.normalEnd !== 'number' ||
        t.normalStart < prevNormalEnd - 0.001 ||
        t.normalEnd <= t.normalStart
      ) {
        errors.push(
          `audioTimings.json "${dlg.audioId}" line "${t.lineId}": non-ascending normal timing (${t.normalStart}..${t.normalEnd}, prevEnd=${prevNormalEnd})`,
        );
      }
      if (
        typeof t.slowStart !== 'number' ||
        typeof t.slowEnd !== 'number' ||
        t.slowStart < prevSlowEnd - 0.001 ||
        t.slowEnd <= t.slowStart
      ) {
        errors.push(
          `audioTimings.json "${dlg.audioId}" line "${t.lineId}": non-ascending slow timing (${t.slowStart}..${t.slowEnd}, prevEnd=${prevSlowEnd})`,
        );
      }
      prevNormalEnd = t.normalEnd;
      prevSlowEnd = t.slowEnd;
    }
  }

  return {
    errors,
    warnings,
    stats: {
      units: units.length,
      lessons: totalLessons,
      dialogues: dialogues.length,
      singleClips: singleClips.length,
      totalAudioIds: seenAudioIds.size,
      totalMp3Expected: seenAudioIds.size * 2,
      missingMp3Count,
      smallMp3Count,
    },
  };
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--dump-jobs')) {
    const { units, reference } = loadAllData();
    const { singleClips, dialogues } = collectAudioJobs(units, reference);
    process.stdout.write(JSON.stringify({ singleClips, dialogues }, null, 2));
    return;
  }

  const result = verifyAll();
  console.log('=== Content & Audio Verification Summary ===');
  console.log(JSON.stringify(result.stats, null, 2));

  if (result.warnings.length > 0) {
    console.log(`\nWarnings (${result.warnings.length}):`);
    for (const w of result.warnings) {
      console.log(`  [WARN] ${w}`);
    }
  }

  if (result.errors.length > 0) {
    console.error(`\nFAILED with ${result.errors.length} error(s):`);
    for (const e of result.errors.slice(0, 100)) {
      console.error(`  [ERR] ${e}`);
    }
    if (result.errors.length > 100) {
      console.error(`  ... and ${result.errors.length - 100} more errors.`);
    }
    process.exit(1);
  }

  console.log('\nPASS: All content, audio files, and timings verified with 0 errors.');
}

main();
