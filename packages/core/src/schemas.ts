// Strict Zod schemas for untrusted content and API snapshots.
//
// These schemas are intentionally kept out of the root `@speeko/core` entry
// point so browser bundles only pay for the runtime helpers they actually use.
// Server code and build tooling import them from `@speeko/core/schemas`.

import { z } from 'zod';
import { DAILY_GOAL_DEFAULT } from './config.js';
import { MAX_BOX, leitnerBoxForLegacy, type SrsCard } from './srs.js';

export const LocaleSchema = z.enum([
  'en', 'hi', 'bn', 'mr', 'te', 'ta', 'kn', 'ml', 'gu', 'pa', 'or',
]);

export const DifficultySchema = z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);

// --- Content schemas --------------------------------------------------------

const baseExercise = z.object({
  id: z.string().min(1),
  kind: z.string(),
  prompt: z.string(),
  audioUrl: z.string().optional(),
  imageUrl: z.string().optional(),
  hint: z.string().optional(),
  /** Stable id for spaced repetition and guidebook grouping. */
  vocabId: z.string().min(1).optional(),
  /** Roman/latin reading for the target-language text, when useful. */
  transliteration: z.string().min(1).optional(),
});

export const ChooseMeaningExercise = baseExercise.extend({
  kind: z.literal('chooseMeaning'),
  options: z.array(z.string()).min(2).max(6),
  answerIndex: z.number().int().min(0),
});

export const WordBankExercise = baseExercise.extend({
  kind: z.literal('wordBank'),
  words: z.array(z.string()).min(2),
  answer: z.array(z.string()).min(1),
});

export const TypeTranslationExercise = baseExercise.extend({
  kind: z.literal('typeTranslation'),
  expected: z.array(z.string()).min(1),
  acceptTypos: z.boolean().default(true),
});

export const ListenChooseExercise = baseExercise.extend({
  kind: z.literal('listenChoose'),
  options: z.array(z.string()).min(2).max(6),
  answerIndex: z.number().int().min(0),
});

export const TypeWhatYouHearExercise = baseExercise.extend({
  kind: z.literal('typeWhatYouHear'),
  expected: z.array(z.string()).min(1),
});

export const MatchPairsExercise = baseExercise.extend({
  kind: z.literal('matchPairs'),
  pairs: z.array(z.tuple([z.string(), z.string()])).min(2).max(8),
});

export const ArrangeSentenceExercise = baseExercise.extend({
  kind: z.literal('arrangeSentence'),
  tiles: z.array(z.string()).min(2),
  answer: z.array(z.string()).min(1),
});

export const FillBlankExercise = baseExercise.extend({
  kind: z.literal('fillBlank'),
  sentence: z.string(),
  options: z.array(z.string()).min(2).max(6),
  answerIndex: z.number().int().min(0),
});

export const SpeakExercise = baseExercise.extend({
  kind: z.literal('speak'),
  expected: z.array(z.string()).min(1),
  softScore: z.boolean().default(true),
});

export const ChooseImageExercise = baseExercise.extend({
  kind: z.literal('chooseImage'),
  options: z.array(z.string()).min(2).max(6),
  answerIndex: z.number().int().min(0),
});

export const ExerciseSchema = z.discriminatedUnion('kind', [
  ChooseMeaningExercise,
  WordBankExercise,
  TypeTranslationExercise,
  ListenChooseExercise,
  TypeWhatYouHearExercise,
  MatchPairsExercise,
  ArrangeSentenceExercise,
  FillBlankExercise,
  SpeakExercise,
  ChooseImageExercise,
]);

export type Exercise = z.infer<typeof ExerciseSchema>;

export const LessonSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  description: z.string().optional(),
  order: z.number().int().min(0),
  difficulty: DifficultySchema,
  xpReward: z.number().int().min(0).default(10),
  exercises: z.array(ExerciseSchema).min(1),
  guidebook: z.string().optional(),
  reviewStatus: z.enum(['draft', 'reviewed', 'automated_reviewed']).default('draft'),
  reviewer: z.string().min(1).optional(),
});

export type Lesson = z.infer<typeof LessonSchema>;

export const UnitSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  description: z.string().optional(),
  order: z.number().int().min(0),
  lessons: z.array(LessonSchema).min(1),
  crownLevel: z.number().int().min(0).max(5).default(0),
  guidebook: z.string().optional(),
  reviewStatus: z.enum(['draft', 'reviewed', 'automated_reviewed']).default('draft'),
  reviewer: z.string().min(1).optional(),
});

export type Unit = z.infer<typeof UnitSchema>;

export const CourseSchema = z.object({
  id: z.string().min(1),
  locale: LocaleSchema,
  sourceLocale: LocaleSchema.default('en'),
  title: z.string(),
  description: z.string().optional(),
  difficulty: DifficultySchema,
  units: z.array(UnitSchema).min(1),
  version: z.string().default('1.0.0'),
  reviewStatus: z.enum(['draft', 'reviewed', 'automated_reviewed']).default('draft'),
  reviewer: z.string().min(1).optional(),
});

export type Course = z.infer<typeof CourseSchema>;

export function validateCourse(input: unknown): Course {
  return CourseSchema.parse(input);
}

// --- Progress schemas -------------------------------------------------------

export const LessonRecordSchema = z.object({
  courseId: z.string().min(1),
  lessonId: z.string().min(1),
  completedAt: z.string().datetime(),
  accuracy: z.number().min(0).max(1),
  xp: z.number().int().min(0),
});

const DateKeySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD');
const TimeZoneSchema = z.string().min(1).max(64);

const LeitnerCardSchema = z.object({
  skillId: z.string().min(1),
  box: z.number().int().min(0).max(MAX_BOX),
  dueAt: z.number().finite(),
  lapses: z.number().int().min(0).default(0),
});

/** Historical SM-2 card written before P5. Read-only; never written again. */
const LegacySm2CardSchema = z.object({
  skillId: z.string().min(1),
  ease: z.number().min(1.3).finite(),
  intervalDays: z.number().min(0).finite(),
  repetitions: z.number().int().min(0),
  dueAt: z.number().finite(),
  lapses: z.number().int().min(0).default(0),
});

/**
 * Zod schema for an SRS card. Accepts the current Leitner shape and the
 * legacy SM-2 shape, but always returns a Leitner card.
 */
export const SrsCardSchema = z
  .union([LeitnerCardSchema, LegacySm2CardSchema])
  .transform((card): SrsCard => {
    if ('box' in card) {
      return {
        skillId: card.skillId,
        box: card.box,
        dueAt: card.dueAt,
        lapses: card.lapses,
      };
    }
    return {
      skillId: card.skillId,
      box: leitnerBoxForLegacy(card),
      dueAt: card.dueAt,
      lapses: card.lapses,
    };
  });

/** Fields shared by every progress snapshot version. */
const progressFields = {
  xp: z.number().int().min(0),
  streak: z.number().int().min(0),
  lastActiveDate: DateKeySchema.nullable(),
  todayDate: DateKeySchema,
  todayXp: z.number().int().min(0),
  completed: z.record(z.string(), LessonRecordSchema),
  lastCourseId: z.string().nullable(),
  lastLessonId: z.string().nullable(),
  srs: z.record(z.string(), SrsCardSchema).default({}),
};

export const ProgressStateV1Schema = z.object({
  version: z.literal(1),
  ...progressFields,
});

export const ProgressStateV2Schema = z.object({
  version: z.literal(2),
  ...progressFields,
  /** Device-local XP and lesson counts per day, for guest habit history. */
  activity: z.record(
    DateKeySchema,
    z.object({
      xp: z.number().int().min(0),
      lessons: z.number().int().min(0),
    }),
  ).default({}),
  /** Learner-settable daily XP goal (default 50). */
  dailyGoal: z.number().int().min(1).max(1000).default(DAILY_GOAL_DEFAULT),
  /** IANA timezone used for day boundaries; null until the client reports one. */
  timeZone: TimeZoneSchema.nullable().default(null),
  /** Equipped fox cosmetic id, or null for the default fox. */
  equippedCosmetic: z.string().min(1).max(64).nullable().default(null),
});

/** Strict input schema for the API: accepts legacy v1 and current v2. */
export const ProgressSnapshotSchema = z.union([ProgressStateV1Schema, ProgressStateV2Schema]);

/** Current (v2) snapshot schema. v1 has its own schema above and is never mutated. */
export const ProgressStateSchema = ProgressStateV2Schema;

export type LessonRecord = z.infer<typeof LessonRecordSchema>;
export type ProgressStateV1 = z.infer<typeof ProgressStateV1Schema>;
export type ProgressState = z.infer<typeof ProgressStateV2Schema>;
export type ProgressSnapshot = z.infer<typeof ProgressSnapshotSchema>;
