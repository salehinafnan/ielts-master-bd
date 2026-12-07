'use client';

import React from 'react';
import { describeTask1Visual, type Task1Visual } from '@/lib/writing-content';

/** Series colours: distinct in colour and in lightness, so they also print. */
const COLORS = ['#1f4e99', '#e07b26', '#3a9a5b', '#8e44ad', '#c0392b', '#17a2b8', '#b8a000', '#6b7280'];
const MARKERS = ['circle', 'square', 'triangle', 'diamond', 'circle', 'square', 'triangle', 'diamond'] as const;

const AXIS = '#4b5563';
const GRID = '#d1d5db';
const TEXT = '#111827';

/** Round axis limits and a step that gives about five gridlines. */
function niceScale(min: number, max: number, ticks = 5) {
  const range = Math.max(max - min, 1e-9);
  const rough = range / ticks;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= rough) ?? 10 * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const values: number[] = [];
  for (let v = lo; v <= hi + step / 1000; v += step) values.push(Math.round(v * 1e6) / 1e6);
  return { min: lo, max: hi, values };
}

function tickLabel(value: number, unit?: string): string {
  const num = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return unit === '%' ? `${num}%` : num;
}

/** Split a label into at most two lines near the middle. */
function wrapLabel(label: string, maxChars: number): string[] {
  if (label.length <= maxChars || !label.includes(' ')) return [label];
  const words = label.split(' ');
  let best = [label];
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    const diff = Math.abs(a.length - b.length);
    if (diff < bestDiff) {
      best = [a, b];
      bestDiff = diff;
    }
  }
  return best;
}

function Legend({ items, kind }: { items: string[]; kind: 'bar' | 'line' }) {
  if ((items.length < 2 && kind === 'bar') || items.every((name) => !name.trim())) return null;
  return (
    <div className="mb-2 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-[#374151]">
      {items.map((name, i) => (
        <span key={name} className="inline-flex items-center gap-1.5">
          <svg width="22" height="12" aria-hidden="true">
            {kind === 'line' ? (
              <>
                <line x1="0" y1="6" x2="22" y2="6" stroke={COLORS[i % COLORS.length]} strokeWidth="2" />
                <Marker shape={MARKERS[i % MARKERS.length]} x={11} y={6} color={COLORS[i % COLORS.length]} />
              </>
            ) : (
              <rect x="5" y="0" width="12" height="12" fill={COLORS[i % COLORS.length]} />
            )}
          </svg>
          <span>{name}</span>
        </span>
      ))}
    </div>
  );
}

function Marker({ shape, x, y, color }: { shape: (typeof MARKERS)[number]; x: number; y: number; color: string }) {
  const r = 4;
  switch (shape) {
    case 'square':
      return <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill={color} />;
    case 'triangle':
      return <polygon points={`${x},${y - r - 1} ${x + r + 1},${y + r} ${x - r - 1},${y + r}`} fill={color} />;
    case 'diamond':
      return <polygon points={`${x},${y - r - 1} ${x + r + 1},${y} ${x},${y + r + 1} ${x - r - 1},${y}`} fill={color} />;
    default:
      return <circle cx={x} cy={y} r={r} fill={color} />;
  }
}

function BarChart({ visual }: { visual: Extract<Task1Visual, { kind: 'bar' }> }) {
  const all = visual.series.flatMap((s) => s.values);
  const scale = niceScale(Math.min(0, ...all), visual.max ?? Math.max(...all));
  const nSeries = visual.series.length;
  const nCats = visual.categories.length;

  if (visual.horizontal) {
    const longest = Math.max(...visual.categories.map((c) => c.length));
    const left = Math.min(160, 16 + longest * 6.5);
    const rowH = Math.max(26, nSeries * 12 + 12);
    const W = 640;
    const top = 8;
    const plotW = W - left - 24;
    const H = top + nCats * rowH + 36;
    const x = (v: number) => left + ((v - scale.min) / (scale.max - scale.min)) * plotW;
    const barH = (rowH - 10) / nSeries;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={describeTask1Visual(visual)}>
        {scale.values.map((v) => (
          <g key={v}>
            <line x1={x(v)} x2={x(v)} y1={top} y2={top + nCats * rowH} stroke={GRID} />
            <text x={x(v)} y={top + nCats * rowH + 16} textAnchor="middle" fontSize="11" fill={TEXT}>
              {tickLabel(v, visual.unit)}
            </text>
          </g>
        ))}
        {visual.categories.map((cat, ci) => (
          <g key={cat}>
            <text x={left - 8} y={top + ci * rowH + rowH / 2 + 4} textAnchor="end" fontSize="12" fill={TEXT}>
              {cat}
            </text>
            {visual.series.map((s, si) => (
              <rect
                key={s.name || si}
                x={x(Math.min(0, s.values[ci]))}
                y={top + ci * rowH + 5 + si * barH}
                width={Math.abs(x(s.values[ci]) - x(0))}
                height={barH - 1}
                fill={COLORS[si % COLORS.length]}
              />
            ))}
          </g>
        ))}
        <line x1={x(0)} x2={x(0)} y1={top} y2={top + nCats * rowH} stroke={AXIS} strokeWidth="1.5" />
        {visual.unit && visual.unit !== '%' && (
          <text x={left + plotW / 2} y={H - 2} textAnchor="middle" fontSize="11" fill={AXIS}>
            {visual.unit}
          </text>
        )}
      </svg>
    );
  }

  const W = 640;
  const H = 340;
  const left = 52;
  const right = 12;
  const top = 12;
  const bottom = 48;
  const plotW = W - left - right;
  const plotH = H - top - bottom;
  const y = (v: number) => top + plotH - ((v - scale.min) / (scale.max - scale.min)) * plotH;
  const slot = plotW / nCats;
  const groupW = slot * 0.72;
  const barW = groupW / nSeries;
  const maxChars = Math.max(6, Math.floor(slot / 6.5));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={describeTask1Visual(visual)}>
      {scale.values.map((v) => (
        <g key={v}>
          <line x1={left} x2={W - right} y1={y(v)} y2={y(v)} stroke={GRID} />
          <text x={left - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill={TEXT}>
            {tickLabel(v, visual.unit)}
          </text>
        </g>
      ))}
      {visual.categories.map((cat, ci) => {
        const x0 = left + ci * slot + (slot - groupW) / 2;
        return (
          <g key={cat}>
            {visual.series.map((s, si) => {
              const v = s.values[ci];
              return (
                <rect
                  key={s.name || si}
                  x={x0 + si * barW + 0.5}
                  y={y(Math.max(0, v))}
                  width={barW - 1}
                  height={Math.abs(y(v) - y(0))}
                  fill={COLORS[si % COLORS.length]}
                />
              );
            })}
            {wrapLabel(cat, maxChars).map((line, li) => (
              <text key={li} x={left + ci * slot + slot / 2} y={H - bottom + 16 + li * 13} textAnchor="middle" fontSize="11" fill={TEXT}>
                {line}
              </text>
            ))}
          </g>
        );
      })}
      <line x1={left} x2={W - right} y1={y(0)} y2={y(0)} stroke={AXIS} strokeWidth="1.5" />
      <line x1={left} x2={left} y1={top} y2={top + plotH} stroke={AXIS} strokeWidth="1.5" />
      {visual.unit && visual.unit !== '%' && (
        <text x={12} y={top + plotH / 2} textAnchor="middle" fontSize="11" fill={AXIS} transform={`rotate(-90 12 ${top + plotH / 2})`}>
          {visual.unit}
        </text>
      )}
    </svg>
  );
}

function LineChart({ visual }: { visual: Extract<Task1Visual, { kind: 'line' }> }) {
  const all = visual.series.flatMap((s) => s.values);
  const scale = niceScale(visual.min ?? Math.min(0, ...all), visual.max ?? Math.max(...all));
  const W = 640;
  const H = 340;
  const left = 56;
  const right = 20;
  const top = 12;
  const bottom = 36;
  const plotW = W - left - right;
  const plotH = H - top - bottom;
  const n = visual.xLabels.length;
  const x = (i: number) => left + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW);
  const y = (v: number) => top + plotH - ((v - scale.min) / (scale.max - scale.min)) * plotH;
  const every = n > 12 ? Math.ceil(n / 12) : 1;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={describeTask1Visual(visual)}>
      {scale.values.map((v) => (
        <g key={v}>
          <line x1={left} x2={W - right} y1={y(v)} y2={y(v)} stroke={GRID} />
          <text x={left - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill={TEXT}>
            {tickLabel(v, visual.unit)}
          </text>
        </g>
      ))}
      {visual.xLabels.map((label, i) =>
        i % every === 0 || i === n - 1 ? (
          <text key={label + i} x={x(i)} y={H - bottom + 18} textAnchor="middle" fontSize="11" fill={TEXT}>
            {label}
          </text>
        ) : null
      )}
      <line x1={left} x2={W - right} y1={top + plotH} y2={top + plotH} stroke={AXIS} strokeWidth="1.5" />
      <line x1={left} x2={left} y1={top} y2={top + plotH} stroke={AXIS} strokeWidth="1.5" />
      {visual.series.map((s, si) => (
        <g key={s.name || si}>
          <polyline
            points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
            fill="none"
            stroke={COLORS[si % COLORS.length]}
            strokeWidth="2.25"
            strokeLinejoin="round"
          />
          {s.values.map((v, i) => (
            <Marker key={i} shape={MARKERS[si % MARKERS.length]} x={x(i)} y={y(v)} color={COLORS[si % COLORS.length]} />
          ))}
        </g>
      ))}
      {visual.unit && visual.unit !== '%' && (
        <text x={12} y={top + plotH / 2} textAnchor="middle" fontSize="11" fill={AXIS} transform={`rotate(-90 12 ${top + plotH / 2})`}>
          {visual.unit}
        </text>
      )}
    </svg>
  );
}

function PieCharts({ visual }: { visual: Extract<Task1Visual, { kind: 'pie' }> }) {
  const labels = Array.from(new Set(visual.charts.flatMap((c) => c.slices.map((s) => s.label))));
  const colorOf = (label: string) => COLORS[labels.indexOf(label) % COLORS.length];
  const R = 82;
  const size = 250;
  return (
    <div>
      <div className="mb-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-[#374151]">
        {labels.map((label) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3" style={{ background: colorOf(label) }} />
            <span>{label}</span>
          </span>
        ))}
      </div>
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${Math.min(visual.charts.length, 3)}, minmax(0, 1fr))` }}>
        {visual.charts.map((chart) => {
          let angle = -Math.PI / 2;
          const cx = size / 2;
          const cy = size / 2;
          return (
            <figure key={chart.label} className="m-0 flex flex-col items-center">
              <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-60 h-auto" role="img" aria-label={`${chart.label}: ${chart.slices.map((s) => `${s.label} ${s.value}%`).join(', ')}`}>
                {chart.slices.map((slice) => {
                  const sweep = (slice.value / 100) * Math.PI * 2;
                  const a0 = angle;
                  const a1 = angle + sweep;
                  angle = a1;
                  const mid = (a0 + a1) / 2;
                  const large = sweep > Math.PI ? 1 : 0;
                  const path =
                    slice.value >= 99.999
                      ? `M ${cx} ${cy - R} A ${R} ${R} 0 1 1 ${cx - 0.01} ${cy - R} Z`
                      : `M ${cx} ${cy} L ${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} A ${R} ${R} 0 ${large} 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} Z`;
                  const lr = R + 16;
                  return (
                    <g key={slice.label}>
                      <path d={path} fill={colorOf(slice.label)} stroke="#ffffff" strokeWidth="1.5" />
                      {slice.value > 0 && (
                        <text
                          x={cx + lr * Math.cos(mid)}
                          y={cy + lr * Math.sin(mid) + 4}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="600"
                          fill={TEXT}
                        >
                          {Number.isInteger(slice.value) ? slice.value : slice.value.toFixed(1)}%
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
              <figcaption className="mt-1 text-center text-xs font-semibold text-[#111827]">{chart.label}</figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}

function DataTable({ visual }: { visual: Extract<Task1Visual, { kind: 'table' }> }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-xs sm:text-sm text-[#111827]">
        <thead>
          <tr>
            {visual.columns.map((c) => (
              <th key={c} className="border border-[#9ca3af] bg-[#f3f4f6] px-2 py-1.5 text-left font-semibold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visual.rows.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td key={ci} className={`border border-[#9ca3af] px-2 py-1.5 ${ci === 0 ? 'font-medium' : 'tabular-nums'}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {visual.note && <p className="mt-2 text-[11px] text-[#4b5563]">{visual.note}</p>}
    </div>
  );
}

/** A Writing Task 1 chart, graph or table drawn from its data. */
export const Task1Chart = React.memo(function Task1Chart({ visual }: { visual: Task1Visual }) {
  return (
    <div className="mt-4 rounded-[4px] border border-[#cfd5de] bg-white p-3 sm:p-5 text-[#111827]">
      <h4 className="mb-3 text-center text-xs sm:text-sm font-bold tracking-tight">{visual.title}</h4>
      {visual.kind === 'bar' && (
        <>
          <Legend items={visual.series.map((s) => s.name)} kind="bar" />
          <BarChart visual={visual} />
        </>
      )}
      {visual.kind === 'line' && (
        <>
          <Legend items={visual.series.map((s) => s.name)} kind="line" />
          <LineChart visual={visual} />
        </>
      )}
      {visual.kind === 'pie' && <PieCharts visual={visual} />}
      {visual.kind === 'table' && <DataTable visual={visual} />}
    </div>
  );
});
