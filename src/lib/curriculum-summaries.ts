import type { AcademyModuleId } from '@/lib/curriculum-data';

export interface AcademyLessonSummary {
  id: string;
  code: string;
  moduleId: AcademyModuleId;
  moduleTitle: string;
  title: string;
  subtitle: string;
  xpReward: number;
  estimatedMinutes: number;
}

export const ACADEMY_LESSON_SUMMARIES: AcademyLessonSummary[] = [
  {
    id: 'cd-1',
    code: 'CD-1',
    moduleId: 'module-1',
    moduleTitle: 'Module 1: CD-IELTS Orientation',
    title: 'The Mechanical Shift — Paper vs. Computer-Delivered IELTS',
    subtitle:
      'Eliminate interface anxiety, eradicate transfer-time errors, and use keyboard/mouse mechanics for an immediate Band 0.5–1.0 efficiency gain.',
    xpReward: 50,
    estimatedMinutes: 12,
  },
  {
    id: 'l-3',
    code: 'L-3',
    moduleId: 'module-2',
    moduleTitle: 'Module 2: IELTS Listening',
    title: 'Spelling, Numbers, Dates & Bangladeshi Acoustic Blindspots',
    subtitle:
      'Conquer the -teen vs -ty stress trap, final consonant clusters, speaker mind-changers, and the Top 10 misspelled academic words.',
    xpReward: 50,
    estimatedMinutes: 14,
  },
  {
    id: 'r-5',
    code: 'R-5',
    moduleId: 'module-3',
    moduleTitle: 'Module 3: IELTS Reading',
    title: 'True / False / Not Given (T/F/NG) Mastery',
    subtitle:
      'Replace HSC speculative inference habits with the 4-Stage Contradiction Acid Test to solve T/F/NG questions in under 75 seconds.',
    xpReward: 50,
    estimatedMinutes: 15,
  },
  {
    id: 'w-t1-1',
    code: 'W-T1-1',
    moduleId: 'module-4',
    moduleTitle: 'Module 4: IELTS Academic Writing',
    title: 'Academic Task 1 — The 4-Paragraph Blueprint & Data Prepositions',
    subtitle:
      'Avoid the Band 5.0 "No Overview" cap and master high-precision data prepositions (by, to, at, of, between/and).',
    xpReward: 50,
    estimatedMinutes: 14,
  },
  {
    id: 'w-t2-1',
    code: 'W-T2-1',
    moduleId: 'module-4',
    moduleTitle: 'Module 4: IELTS Academic Writing',
    title: 'Task 2 — Opinion Essays, The PEEL Engine & Banned Clichés',
    subtitle:
      'Overcome the indecisive "both sides" Band 6.0 trap, structure body paragraphs with PEEL, and eliminate memorized coaching clichés.',
    xpReward: 50,
    estimatedMinutes: 15,
  },
  {
    id: 'w-t2-2',
    code: 'W-T2-2',
    moduleId: 'module-4',
    moduleTitle: 'Module 4: IELTS Academic Writing',
    title: 'Task 2 — Reading the Question: Five Essay Types',
    subtitle:
      'Recognise opinion, discussion, problem–solution, advantages–disadvantages and two-part questions, and plan an answer that covers every part of the task.',
    xpReward: 50,
    estimatedMinutes: 14,
  },
  {
    id: 's-1',
    code: 'S-1',
    moduleId: 'module-5',
    moduleTitle: 'Module 5: IELTS Speaking',
    title: 'Part 1 Fluency — The AREA Strategy & F, V, Z Sounds',
    subtitle:
      'Break out of flat syllable-timed rhythm, structure 4-sentence Part 1 answers with AREA, and pronounce F, V, and Z cleanly.',
    xpReward: 50,
    estimatedMinutes: 12,
  },
  {
    id: 'bg-1',
    code: 'BG-1',
    moduleId: 'module-6',
    moduleTitle: 'Module 6: The Bangladesh Linguistic Bridge',
    title: 'Eradicating the Zero-Article & Preposition Blindspots',
    subtitle:
      'Fix the #1 grammatical accuracy leak for Bangladeshi candidates: missing "a/an/the" articles and locative "-এ / -তে" preposition confusion.',
    xpReward: 50,
    estimatedMinutes: 14,
  },
];

export function getAcademyLessonSummary(lessonId: string): AcademyLessonSummary | undefined {
  return ACADEMY_LESSON_SUMMARIES.find((item) => item.id === lessonId);
}
