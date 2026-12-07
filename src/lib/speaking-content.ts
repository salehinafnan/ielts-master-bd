/**
 * Speaking test content in the shape of the real test:
 * - Part 1: about three topic frames of short questions (4–5 minutes).
 * - Part 2: a cue card, then one or two short rounding-off questions.
 * - Part 3: discussion questions on themes linked to Part 2, with follow-ups.
 *
 * Stored content may also use the older shape { part1: { topic, questions } }.
 */

/** One question the examiner asks. */
export interface SpeakingTurn {
  text: string;
  /** The topic frame or theme it belongs to. */
  topic: string;
  /** Said before the question when a new topic starts, e.g. "Let's talk about music." */
  lead?: string;
  /** A follow-up to the previous Part 3 question. */
  followUp?: boolean;
}

export interface SpeakingTestContent {
  part1: { turns: SpeakingTurn[] };
  part2: {
    topic: string;
    cueCard: { title: string; prompts: string[] };
    /** Short questions after the long turn, e.g. "Do you often ...?" */
    roundingOff: string[];
  };
  part3: { topic: string; turns: SpeakingTurn[] };
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.map((v) => String(v).trim()).filter(Boolean) : [];
}

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function part1Turns(raw: UnknownRecord): SpeakingTurn[] {
  const frames = Array.isArray(raw.frames) ? raw.frames.filter(isRecord) : [{ topic: raw.topic, questions: raw.questions }];
  const turns: SpeakingTurn[] = [];
  frames.forEach((frame, idx) => {
    const topic = str(frame.topic);
    const questions = strings(frame.questions);
    questions.forEach((text, qIdx) => {
      const turn: SpeakingTurn = { text, topic };
      if (qIdx === 0) {
        const lead = str(frame.lead);
        if (lead) turn.lead = lead;
        else if (idx > 0 && topic) turn.lead = `Now let's talk about ${topic.toLowerCase()}.`;
      }
      turns.push(turn);
    });
  });
  return turns;
}

function part3Turns(raw: UnknownRecord): SpeakingTurn[] {
  const themes = Array.isArray(raw.themes) ? raw.themes.filter(isRecord) : [{ topic: raw.topic, questions: raw.questions }];
  const turns: SpeakingTurn[] = [];
  themes.forEach((theme, idx) => {
    const topic = str(theme.topic);
    const questions = Array.isArray(theme.questions) ? theme.questions : [];
    let first = true;
    for (const q of questions) {
      const text = isRecord(q) ? str(q.text) : str(q);
      if (!text) continue;
      const turn: SpeakingTurn = { text, topic };
      if (first && idx > 0 && topic) turn.lead = `Let's move on to ${topic.toLowerCase()}.`;
      first = false;
      turns.push(turn);
      if (isRecord(q)) {
        for (const followUp of strings(q.followUps)) turns.push({ text: followUp, topic, followUp: true });
      }
    }
  });
  return turns;
}

/** Read stored Speaking content. Returns null if a part is missing. */
export function normalizeSpeakingContent(raw: unknown): SpeakingTestContent | null {
  if (!isRecord(raw) || !isRecord(raw.part1) || !isRecord(raw.part2) || !isRecord(raw.part3)) return null;
  const cue = isRecord(raw.part2.cueCard) ? raw.part2.cueCard : null;
  const content: SpeakingTestContent = {
    part1: { turns: part1Turns(raw.part1) },
    part2: {
      topic: str(raw.part2.topic),
      cueCard: { title: str(cue?.title), prompts: strings(cue?.prompts) },
      roundingOff: strings(raw.part2.roundingOff),
    },
    part3: { topic: str(raw.part3.topic), turns: part3Turns(raw.part3) },
  };
  if (content.part1.turns.length === 0 || !content.part2.cueCard.title || content.part3.turns.length === 0) {
    return null;
  }
  return content;
}

export interface ContentReport {
  errors: string[];
  warnings: string[];
}

export function validateSpeakingContent(raw: unknown): ContentReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const content = normalizeSpeakingContent(raw);
  if (!content) {
    errors.push('Speaking content needs part1 (questions), part2 (cueCard with title and prompts) and part3 (questions).');
    return { errors, warnings };
  }
  const p1 = content.part1.turns;
  const frames = new Set(p1.map((t) => t.topic));
  if (frames.size < 3) warnings.push(`Part 1 has ${frames.size} topic frame(s); the real test uses about three.`);
  if (p1.length < 9 || p1.length > 14) warnings.push(`Part 1 has ${p1.length} questions; about 10–12 fill the 4–5 minutes.`);

  const cue = content.part2.cueCard;
  if (!/^describe\b/i.test(cue.title)) warnings.push('Part 2: cue cards usually start "Describe ...".');
  if (cue.prompts.length !== 4) warnings.push(`Part 2: the cue card has ${cue.prompts.length} prompts; real cards have four.`);
  if (cue.prompts.length > 0 && !/^and explain\b/i.test(cue.prompts[cue.prompts.length - 1])) {
    warnings.push('Part 2: the last prompt usually starts "and explain ...".');
  }
  if (content.part2.roundingOff.length === 0) warnings.push('Part 2 has no rounding-off questions.');
  if (content.part2.roundingOff.length > 2) warnings.push('Part 2: use one or two rounding-off questions.');

  const p3 = content.part3.turns;
  if (p3.filter((t) => !t.followUp).length < 4) warnings.push('Part 3 has fewer than four main questions.');
  if (!p3.some((t) => t.followUp)) warnings.push('Part 3 has no follow-up questions.');
  if (p3.length > 10) warnings.push(`Part 3 has ${p3.length} questions; that is more than 4–5 minutes allows.`);

  for (const turn of [...p1, ...p3]) {
    // "Why?" or "Why not?" after a question is normal examiner wording.
    const core = turn.text.replace(/\s*(why( or why not| not)?|why\/why not)\?\s*$/i, '');
    const marks = (core.match(/\?/g) ?? []).length;
    if (marks > 1) warnings.push(`"${turn.text}" asks more than one question. Examiners ask one at a time.`);
  }
  return { errors, warnings };
}
