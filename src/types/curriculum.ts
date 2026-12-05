export type VoiceKey = 'yvette' | 'yves' | 'charline' | 'gerard' | 'ariane' | 'fabrice';

export type LessonStageId =
  | 'goal'
  | 'dialogue'
  | 'teacher'
  | 'practice'
  | 'speaking';

export interface DialogueLine {
  id: string;
  speaker: string;
  voice: VoiceKey;
  fr: string;
  en: string;
  phoneticsHint?: string;
  /** Marks silent letters in `{...}` and liaisons with `‿`, e.g. `Vou{s}‿alle{z} bien ?` */
  liaisonMarkup?: string;
}

export interface MultipleChoiceItem {
  id: string;
  prompt: string;
  audioId?: string;
  audioText?: string;
  audioVoice?: VoiceKey;
  options: string[];
  answerIndex: number;
  hint: string;
  feedback: string;
}

export interface TeacherNoteTableRow {
  cells: string[];
  audioId?: string;
  audioText?: string;
  audioVoice?: VoiceKey;
}

export interface TeacherNoteExample {
  fr: string;
  en: string;
  ipa?: string;
  audioId: string;
  audioVoice?: VoiceKey;
}

export interface TeacherNote {
  id: string;
  kind: 'grammar' | 'vocab' | 'phonetics' | 'culture';
  title: string;
  explanation: string;
  beyondDuolingo?: string;
  table?: {
    headers: string[];
    rows: TeacherNoteTableRow[];
  };
  examples: TeacherNoteExample[];
}

export interface ListeningChoiceExercise {
  kind: 'listening-choice';
  id: string;
  source: string;
  instruction: string;
  items: Array<{
    id: string;
    audioId: string;
    audioText: string;
    audioVoice?: VoiceKey;
    prompt?: string;
    options: string[];
    answerIndex: number;
    hint: string;
    feedback: string;
  }>;
}

export interface MatchPairsExercise {
  kind: 'match-pairs';
  id: string;
  source: string;
  instruction: string;
  pairs: Array<{
    id: string;
    left: string;
    leftAudioId?: string;
    leftAudioText?: string;
    leftAudioVoice?: VoiceKey;
    right: string;
    explanation?: string;
  }>;
}

export interface FillBlankExercise {
  kind: 'fill-blank';
  id: string;
  source: string;
  instruction: string;
  wordBank?: string[];
  items: Array<{
    id: string;
    before: string;
    after: string;
    answers: string[];
    audioId?: string;
    audioText?: string;
    audioVoice?: VoiceKey;
    hint: string;
    feedback: string;
  }>;
}

export interface MultipleChoiceExercise {
  kind: 'multiple-choice';
  id: string;
  source: string;
  instruction: string;
  items: MultipleChoiceItem[];
}

export interface SortCategoriesExercise {
  kind: 'sort-categories';
  id: string;
  source: string;
  instruction: string;
  categories: Array<{
    id: string;
    label: string;
    description?: string;
  }>;
  items: Array<{
    id: string;
    text: string;
    audioId?: string;
    audioVoice?: VoiceKey;
    categoryId: string;
    feedback: string;
  }>;
}

export type Exercise =
  | ListeningChoiceExercise
  | MatchPairsExercise
  | FillBlankExercise
  | MultipleChoiceExercise
  | SortCategoriesExercise;

export interface RepeatDrill {
  id: string;
  fr: string;
  en: string;
  tip: string;
  audioId: string;
  audioVoice?: VoiceKey;
}

export interface RoleplayTurn {
  id: string;
  partnerLineFr: string;
  partnerLineEn: string;
  partnerAudioId: string;
  partnerVoice?: VoiceKey;
  userPromptEn: string;
  modelAnswerFr: string;
  modelAnswerAudioId: string;
  modelAnswerVoice?: VoiceKey;
  hints: string[];
}

export interface NicoPromptItem {
  fr: string;
  en: string;
  audioId?: string;
  audioVoice?: VoiceKey;
}

export interface Lesson {
  id: string;
  unitNumber: number;
  lessonNumber: number;
  titleFr: string;
  titleEn: string;
  durationMin: number;
  sourceRef: string;
  goal: {
    situation: string;
    objectives: string[];
    teacherIntro: string;
    cultureNote?: {
      title: string;
      body: string;
    };
  };
  dialogue: {
    id: string;
    title: string;
    context: string;
    audioId: string;
    lines: DialogueLine[];
    comprehension: MultipleChoiceItem[];
  };
  teacherNotes: TeacherNote[];
  exercises: Exercise[];
  speaking: {
    repeatDrills: RepeatDrill[];
    roleplay: {
      scenario: string;
      turns: RoleplayTurn[];
    };
    practiceWithNico: {
      title: string;
      scenario: string;
      prompts: NicoPromptItem[];
      tipForNico: string;
    };
  };
}

export interface Unit {
  id: string;
  number: number;
  titleFr: string;
  titleEn: string;
  subtitle: string;
  bookPages: {
    methode: string;
    cahier: string;
  };
  colorToken: string;
  lessons: Lesson[];
}

export interface DialogueTimingEntry {
  lineId: string;
  normalStart: number;
  normalEnd: number;
  slowStart: number;
  slowEnd: number;
}

export interface AudioTimingEntry {
  normalDuration: number;
  slowDuration: number;
  lines?: DialogueTimingEntry[];
}

export type AudioTimingManifest = Record<string, AudioTimingEntry>;

export interface ReferenceAlphabetItem {
  letter: string;
  phonetic: string;
  ipa: string;
  exampleFr: string;
  exampleEn: string;
  note?: string;
  audioId: string;
  audioText: string;
}

export interface ReferenceNumberItem {
  value: number;
  fr: string;
  note?: string;
  audioId: string;
}

export interface ReferenceVerbTable {
  id: string;
  infinitive: string;
  meaningEn: string;
  unitRef: string;
  tip: string;
  audioId: string;
  audioText: string;
  forms: Array<{
    pronoun: string;
    form: string;
    fullFr: string;
    audioId: string;
  }>;
}

export interface ReferenceGrammarRule {
  id: string;
  title: string;
  unitRef: string;
  summary: string;
  examples: Array<{ fr: string; en: string; audioId: string }>;
}

export interface ReferenceData {
  alphabet: ReferenceAlphabetItem[];
  numbers: ReferenceNumberItem[];
  verbs: ReferenceVerbTable[];
  grammarQuickRules: ReferenceGrammarRule[];
}
