import type { QuestionItem } from './types';
import {
  describeQuestion,
  formatWordLimit,
  passageParagraphs,
  type ExamContent,
  type ExamQuestionGroup,
} from './test-content';
import { checkObjectiveAnswer, extractOptionToken, fitsWordLimit } from './ielts-scoring';
import { getAnswerMode } from './question-types';

export interface TestMarkingResult {
  /** Every question in number order. */
  questions: QuestionItem[];
  /** Question number → correct. */
  correct: Record<number, boolean>;
  rawScore: number;
}

/**
 * "Choose TWO letters" across Questions 21–22: each chosen letter fills one
 * question number, and each correct letter earns one mark, in either order.
 * A letter only counts once.
 */
function markChooseSeveral(
  group: ExamQuestionGroup,
  answers: Record<number, string>,
  correct: Record<number, boolean>
) {
  const keyLetters = new Set(
    group.questions.flatMap((q) =>
      q.correctAnswers.flatMap((a) => a.split(/[,/]+/)).map((a) => extractOptionToken(a)).filter(Boolean)
    )
  );
  const used = new Set<string>();
  for (const q of group.questions) {
    const raw = answers[q.questionNumber] ?? '';
    const letter = raw.trim() ? extractOptionToken(raw) : '';
    const isRight = letter !== '' && keyLetters.has(letter) && !used.has(letter);
    if (letter) used.add(letter);
    correct[q.questionNumber] = isRight;
  }
}

/** Mark a whole Reading or Listening paper. */
export function markTestAnswers(content: ExamContent, answers: Record<number, string>): TestMarkingResult {
  const correct: Record<number, boolean> = {};
  const questions: QuestionItem[] = [];

  for (const section of content.sections) {
    for (const group of section.groups) {
      questions.push(...group.questions);
      if (group.category === 'MCQ_MULTIPLE' && group.questions.length > 1) {
        markChooseSeveral(group, answers, correct);
        continue;
      }
      for (const q of group.questions) {
        const answer = answers[q.questionNumber] ?? '';
        correct[q.questionNumber] = Boolean(
          answer && checkObjectiveAnswer(answer, q.correctAnswers, q.category, group.wordLimit)
        );
      }
    }
  }

  questions.sort((a, b) => a.questionNumber - b.questionNumber);
  const rawScore = questions.reduce((sum, q) => sum + (correct[q.questionNumber] ? 1 : 0), 0);
  return { questions, correct, rawScore };
}

/** One row of the answer review on the results page. */
export interface ReviewItem {
  questionNumber: number;
  category: string;
  /** The statement, question, or the line of notes/table holding the gap. */
  prompt: string;
  userAnswer: string;
  /** Accepted answers, written out for display. */
  correctAnswerText: string;
  explanation: string;
  isCorrect: boolean;
  /** "NO MORE THAN TWO WORDS AND/OR A NUMBER" when the group sets a limit. */
  wordLimit?: string;
  /** The answer was wrong only because it went over the word limit. */
  overWordLimit?: boolean;
  /** Passage or part the question belongs to. */
  sectionNumber: number;
  /** The exact words in the passage or script that give the answer. */
  evidence?: string;
}

/** A passage or Listening script, shown on the review screen with evidence highlighted. */
export interface ReviewSource {
  sectionNumber: number;
  title: string;
  kind: 'passage' | 'transcript';
  /** Passage paragraphs, or the spoken lines of the script. */
  blocks: Array<{ speaker?: string; text: string }>;
}

export function buildReviewSources(content: ExamContent): ReviewSource[] {
  const sources: ReviewSource[] = [];
  for (const section of content.sections) {
    if (section.passageHtml) {
      sources.push({
        sectionNumber: section.sectionNumber,
        title: section.title,
        kind: 'passage',
        blocks: passageParagraphs(section.passageHtml).map((text) => ({ text })),
      });
    } else if (section.transcript) {
      const blocks = section.transcript
        .filter((line) => line.text)
        .map((line) => ({ speaker: line.speaker, text: line.text as string }));
      if (blocks.length > 0) {
        sources.push({ sectionNumber: section.sectionNumber, title: section.title, kind: 'transcript', blocks });
      }
    }
  }
  return sources;
}

function optionLabel(options: string[] | undefined, answer: string): string {
  const token = extractOptionToken(answer);
  const match = options?.find((o) => extractOptionToken(o) === token);
  return match ?? answer;
}

/** Build the results-page review from the same marking used for the score. */
export function buildReviewItems(
  content: ExamContent,
  answers: Record<number, string>,
  marking: TestMarkingResult = markTestAnswers(content, answers)
): ReviewItem[] {
  const items: ReviewItem[] = [];
  for (const section of content.sections) {
    for (const group of section.groups) {
      const mode = getAnswerMode(group.category);
      const chooseSeveral = group.category === 'MCQ_MULTIPLE' && group.questions.length > 1;
      for (const q of group.questions) {
        const options = q.options ?? group.options;
        const userAnswer = (answers[q.questionNumber] ?? '').trim();
        let correctAnswerText: string;
        if (chooseSeveral) {
          const letters = Array.from(
            new Set(q.correctAnswers.flatMap((a) => a.split(/[,/]+/)).map((a) => a.trim()).filter(Boolean))
          );
          correctAnswerText = `${letters.map((l) => optionLabel(options, l)).join(' | ')} (in either order)`;
        } else if (mode === 'typed') {
          correctAnswerText = q.correctAnswers.join(' / ');
        } else {
          correctAnswerText = optionLabel(options, q.correctAnswers[0] ?? '');
        }

        const isCorrect = marking.correct[q.questionNumber] === true;
        const wordLimit = mode === 'typed' && group.wordLimit ? formatWordLimit(group.wordLimit) : undefined;
        const overWordLimit =
          !isCorrect &&
          mode === 'typed' &&
          userAnswer !== '' &&
          !fitsWordLimit(userAnswer, group.wordLimit) &&
          checkObjectiveAnswer(userAnswer, q.correctAnswers, q.category);

        items.push({
          questionNumber: q.questionNumber,
          category: q.category,
          prompt: group.category === 'MCQ_MULTIPLE' && group.prompt ? group.prompt : describeQuestion(group, q),
          userAnswer: userAnswer && mode !== 'typed' ? optionLabel(options, userAnswer) : userAnswer,
          correctAnswerText,
          explanation: q.explanation,
          isCorrect,
          wordLimit,
          overWordLimit: overWordLimit || undefined,
          sectionNumber: section.sectionNumber,
          evidence: q.evidence,
        });
      }
    }
  }
  return items.sort((a, b) => a.questionNumber - b.questionNumber);
}
