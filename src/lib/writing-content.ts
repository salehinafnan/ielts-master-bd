/**
 * Writing test content: Task 1 visuals stored as data (drawn by the exam page
 * and described in full to the AI examiner), and Task 2 essay types.
 */

export interface ChartSeries {
  name: string;
  values: number[];
}

/** A Task 1 visual described by its data, so it is drawn exactly. */
export type Task1Visual =
  | {
      kind: 'bar';
      title: string;
      /** Shown on the value axis, e.g. "%" or "millions of tonnes". */
      unit?: string;
      /** Category labels along the bottom (or left, for horizontal bars). */
      categories: string[];
      series: ChartSeries[];
      /** Top of the value axis; worked out from the data if left out. */
      max?: number;
      horizontal?: boolean;
    }
  | {
      kind: 'line';
      title: string;
      unit?: string;
      /** Points along the time axis, e.g. years. */
      xLabels: string[];
      series: ChartSeries[];
      max?: number;
      min?: number;
    }
  | {
      kind: 'pie';
      title: string;
      /** One or more pie charts, e.g. one per year. Values are percentages. */
      charts: Array<{ label: string; slices: Array<{ label: string; value: number }> }>;
    }
  | {
      kind: 'table';
      title: string;
      columns: string[];
      rows: string[][];
      note?: string;
    };

export type EssayType = 'opinion' | 'discussion' | 'problem_solution' | 'advantages_disadvantages' | 'two_part';

export const ESSAY_TYPE_LABELS: Record<EssayType, string> = {
  opinion: 'Opinion (agree or disagree)',
  discussion: 'Discuss both views and give your opinion',
  problem_solution: 'Problem and solution',
  advantages_disadvantages: 'Advantages and disadvantages',
  two_part: 'Two-part question',
};

export interface WritingTask {
  taskNumber: 1 | 2;
  title?: string;
  promptText: string;
  /** Task 1: the chart, graph or table, as data. */
  visual?: Task1Visual;
  /** Task 1: a picture instead (map or process diagram). */
  imageUrl?: string;
  /** Task 1 fallback: a text description when there is no visual or picture. */
  imageDescription?: string;
  /** Task 2 */
  essayType?: EssayType;
  minWords?: number;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asNumberArray(value: unknown): number[] | null {
  if (!Array.isArray(value)) return null;
  const nums = value.map((v) => Number(v));
  return nums.every((n) => Number.isFinite(n)) ? nums : null;
}

function asStringArray(value: unknown): string[] | null {
  return Array.isArray(value) ? value.map((v) => String(v)) : null;
}

function parseSeries(value: unknown): ChartSeries[] | null {
  if (!Array.isArray(value)) return null;
  const series: ChartSeries[] = [];
  for (const raw of value) {
    if (!isRecord(raw)) return null;
    const values = asNumberArray(raw.values);
    if (!values) return null;
    series.push({ name: String(raw.name ?? ''), values });
  }
  return series;
}

/** Read a stored visual; returns null if it is not a usable chart. */
export function parseTask1Visual(value: unknown): Task1Visual | null {
  if (!isRecord(value)) return null;
  const title = String(value.title ?? '');
  const unit = typeof value.unit === 'string' ? value.unit : undefined;
  const max = Number.isFinite(Number(value.max)) && value.max !== undefined ? Number(value.max) : undefined;
  switch (value.kind) {
    case 'bar': {
      const categories = asStringArray(value.categories);
      const series = parseSeries(value.series);
      if (!categories || !series) return null;
      return { kind: 'bar', title, unit, categories, series, max, horizontal: value.horizontal === true };
    }
    case 'line': {
      const xLabels = asStringArray(value.xLabels);
      const series = parseSeries(value.series);
      if (!xLabels || !series) return null;
      const min = Number.isFinite(Number(value.min)) && value.min !== undefined ? Number(value.min) : undefined;
      return { kind: 'line', title, unit, xLabels, series, max, min };
    }
    case 'pie': {
      if (!Array.isArray(value.charts)) return null;
      const charts = value.charts.filter(isRecord).map((c) => ({
        label: String(c.label ?? ''),
        slices: Array.isArray(c.slices)
          ? c.slices.filter(isRecord).map((s) => ({ label: String(s.label ?? ''), value: Number(s.value) }))
          : [],
      }));
      return { kind: 'pie', title, charts };
    }
    case 'table': {
      const columns = asStringArray(value.columns);
      if (!columns || !Array.isArray(value.rows)) return null;
      const rows = value.rows.map((r) => asStringArray(r) ?? []);
      return { kind: 'table', title, columns, rows, note: typeof value.note === 'string' ? value.note : undefined };
    }
    default:
      return null;
  }
}

function formatValue(value: number, unit?: string): string {
  const num = Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100);
  if (!unit) return num;
  return unit === '%' ? `${num}%` : `${num} ${unit}`;
}

/**
 * The visual written out as plain data for the AI examiner, so it can check
 * every figure the candidate reports.
 */
export function describeTask1Visual(visual: Task1Visual): string {
  const lines: string[] = [];
  switch (visual.kind) {
    case 'bar':
    case 'line': {
      const labels = visual.kind === 'bar' ? visual.categories : visual.xLabels;
      lines.push(`${visual.kind === 'bar' ? 'Bar chart' : 'Line graph'}: ${visual.title}${visual.unit ? ` (unit: ${visual.unit})` : ''}`);
      for (const s of visual.series) {
        const points = labels.map((label, i) => `${label} ${formatValue(s.values[i], visual.unit)}`);
        lines.push(`${s.name || 'Values'}: ${points.join('; ')}`);
      }
      break;
    }
    case 'pie':
      lines.push(`Pie chart(s): ${visual.title}`);
      for (const chart of visual.charts) {
        lines.push(`${chart.label}: ${chart.slices.map((s) => `${s.label} ${formatValue(s.value, '%')}`).join('; ')}`);
      }
      break;
    case 'table':
      lines.push(`Table: ${visual.title}`);
      lines.push(visual.columns.join(' | '));
      for (const row of visual.rows) lines.push(row.join(' | '));
      if (visual.note) lines.push(`Note: ${visual.note}`);
      break;
  }
  return lines.join('\n');
}

/** Find Task 1 or Task 2 in stored content ({ tasks: [...] } or { task1, task2 }). */
export function getWritingTask(content: unknown, taskNumber: 1 | 2): (UnknownRecord & { visual?: unknown }) | null {
  if (!isRecord(content)) return null;
  if (Array.isArray(content.tasks)) {
    const tasks = content.tasks.filter(isRecord);
    return tasks.find((t) => Number(t.taskNumber) === taskNumber) ?? tasks[taskNumber - 1] ?? null;
  }
  const t = content[`task${taskNumber}`];
  return isRecord(t) ? t : null;
}

export interface ContentReport {
  errors: string[];
  warnings: string[];
}

const ESSAY_TYPES = new Set(Object.keys(ESSAY_TYPE_LABELS));

export function validateWritingContent(content: unknown): ContentReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const t1 = getWritingTask(content, 1);
  const t2 = getWritingTask(content, 2);
  if (!t1) errors.push('Task 1 is missing.');
  if (!t2) errors.push('Task 2 is missing.');

  if (t1) {
    const prompt = String(t1.promptText ?? t1.prompt ?? '');
    if (!prompt.trim()) errors.push('Task 1 has no "promptText".');
    if (!/at least 150 words/i.test(prompt)) warnings.push('Task 1: the prompt should end "Write at least 150 words."');
    if (!/summari[sz]e the information by selecting and reporting the main features/i.test(prompt)) {
      warnings.push('Task 1: use the standard wording "Summarise the information by selecting and reporting the main features, and make comparisons where relevant."');
    }
    if (t1.visual !== undefined) {
      const visual = parseTask1Visual(t1.visual);
      if (!visual) errors.push('Task 1: "visual" is not a valid bar, line, pie or table description.');
      else checkVisual(visual, errors, warnings);
    } else if (!t1.imageUrl) {
      warnings.push('Task 1 has no "visual" or "imageUrl", so students see only a text description.');
    }
  }

  if (t2) {
    const prompt = String(t2.promptText ?? t2.prompt ?? '');
    if (!prompt.trim()) errors.push('Task 2 has no "promptText".');
    if (!/at least 250 words/i.test(prompt)) warnings.push('Task 2: the prompt should end "Write at least 250 words."');
    if (t2.essayType !== undefined && !ESSAY_TYPES.has(String(t2.essayType))) {
      errors.push(`Task 2: "essayType" must be one of ${Array.from(ESSAY_TYPES).join(', ')}.`);
    }
    if (t2.essayType === undefined) warnings.push('Task 2 has no "essayType".');
  }
  return { errors, warnings };
}

function checkVisual(visual: Task1Visual, errors: string[], warnings: string[]) {
  if (!visual.title.trim()) errors.push('Task 1: the visual needs a "title".');
  if (visual.kind === 'bar' || visual.kind === 'line') {
    const labels = visual.kind === 'bar' ? visual.categories : visual.xLabels;
    if (labels.length < 2) errors.push('Task 1: the chart needs at least two categories or points.');
    if (visual.series.length === 0) errors.push('Task 1: the chart has no data series.');
    for (const s of visual.series) {
      if (s.values.length !== labels.length) {
        errors.push(`Task 1: series "${s.name}" has ${s.values.length} values for ${labels.length} ${visual.kind === 'bar' ? 'categories' : 'points'}.`);
      }
      if (visual.series.length > 1 && !s.name.trim()) errors.push('Task 1: every series needs a "name" for the legend.');
    }
    const top = Math.max(...visual.series.flatMap((s) => s.values));
    if (visual.max !== undefined && top > visual.max) errors.push(`Task 1: a value (${top}) is above the axis maximum (${visual.max}).`);
    if (visual.series.length > 5) warnings.push('Task 1: more than five series is hard to read.');
  }
  if (visual.kind === 'pie') {
    if (visual.charts.length === 0) errors.push('Task 1: the pie visual has no charts.');
    for (const chart of visual.charts) {
      const total = chart.slices.reduce((sum, s) => sum + s.value, 0);
      if (Math.abs(total - 100) > 0.5) errors.push(`Task 1: the "${chart.label}" pie adds up to ${total}%, not 100%.`);
      if (chart.slices.some((s) => !(s.value >= 0))) errors.push(`Task 1: the "${chart.label}" pie has a negative or missing value.`);
    }
    const labelSets = new Set(visual.charts.map((c) => c.slices.map((s) => s.label).join('|')));
    if (labelSets.size > 1) warnings.push('Task 1: the pies use different slice labels, so they are hard to compare.');
  }
  if (visual.kind === 'table') {
    for (const row of visual.rows) {
      if (row.length !== visual.columns.length) {
        errors.push(`Task 1: the table row "${row[0] ?? ''}" has ${row.length} cells for ${visual.columns.length} columns.`);
      }
    }
  }
}
