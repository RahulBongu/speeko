// Runtime-free content types. Zod schemas live in `@speeko/core/schemas`
// so browser bundles never include the validator.
export type { Course, Exercise, Lesson, Unit } from './schemas.js';
