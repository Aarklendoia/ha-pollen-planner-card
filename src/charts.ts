import { svg, type TemplateResult } from "lit";
import { LEVELS, levelColor } from "./levels";
import type { Noted } from "./types";

/** Drawn at the card's real width, so the text keeps its size: only the width follows the card. */
const H = 96;
const TOP = 8;
const BOTTOM = 18;
const HOUR = 3_600_000;

/** Today and tomorrow, hour by hour: an area, the current hour, the hour to air. */
export function hoursChart(
  hours: [string, number][],
  now: number,
  airing: number | undefined,
  labels: { today: string; tomorrow: string },
  W: number,
): TemplateResult {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const from = start.getTime();
  const span = 48 * HOUR;
  const max = Math.max(10, ...hours.map(([, grains]) => grains));
  const x = (time: number) => ((time - from) / span) * W;
  const y = (grains: number) => H - BOTTOM - (grains / max) * (H - BOTTOM - TOP);
  const points = hours.map(([time, grains]) => [x(Date.parse(time)), y(grains)] as const);
  const line = points.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join("");
  const area = points.length
    ? `${line}L${points[points.length - 1][0].toFixed(1)},${H - BOTTOM}L${points[0][0].toFixed(1)},${H - BOTTOM}Z`
    : "";
  const ticks = [6, 12, 18, 30, 36, 42];
  return svg`<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
    <line class="axis" x1="0" x2="${W}" y1="${H - BOTTOM}" y2="${H - BOTTOM}" />
    <line class="midnight" x1="${W / 2}" x2="${W / 2}" y1="${TOP}" y2="${H - BOTTOM}" />
    ${ticks.map(
      (hour) => svg`<text class="tick" x="${x(from + hour * HOUR)}" y="${H - 4}">${hour % 24}h</text>`,
    )}
    <text class="day" x="4" y="${TOP + 8}">${labels.today}</text>
    <text class="day" x="${W / 2 + 4}" y="${TOP + 8}">${labels.tomorrow}</text>
    <path class="area" d="${area}" />
    <path class="line" d="${line}" />
    <line class="now" x1="${x(now)}" x2="${x(now)}" y1="${TOP}" y2="${H - BOTTOM}" />
    ${airing !== undefined && airing >= from && airing < from + span
      ? svg`<circle class="airing" cx="${x(airing)}" cy="${y(grainsAt(hours, airing))}" r="4" />`
      : ""}
  </svg>`;
}

function grainsAt(hours: [string, number][], time: number): number {
  const found = hours.find(([hour]) => Date.parse(hour) === time);
  return found ? found[1] : 0;
}

export interface LevelStat {
  level: number;
  days: number;
  mean: number | null;
}

/** The symptoms noted, averaged by the pollen level of their day. */
export function byLevel(journal: Noted[]): LevelStat[] {
  return LEVELS.map((level) => {
    const scores = journal.filter((noted) => noted.level === level).map((noted) => noted.score);
    return {
      level,
      days: scores.length,
      mean: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null,
    };
  });
}

/** A bar per level, as high as the symptoms; a dashed line where the alerts start. */
export function seasonChart(
  stats: LevelStat[],
  maxScore: number,
  threshold: number,
  labels: { threshold: string; days: (n: number) => string },
  W: number,
): TemplateResult {
  const slot = W / stats.length;
  const bar = Math.min(slot * 0.56, 36);
  const top = TOP + 10;
  const base = H - BOTTOM - 10;
  const mark = (threshold - 1) * slot;
  return svg`<svg class="chart season" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
    <line class="axis" x1="0" x2="${W}" y1="${base}" y2="${base}" />
    ${stats.map(({ level, days, mean }, i) => {
      const cx = i * slot + slot / 2;
      const height = mean === null ? 0 : Math.max(2, (mean / maxScore) * (base - top));
      return svg`
        ${mean === null
          ? svg`<line class="empty" x1="${cx - bar / 2}" x2="${cx + bar / 2}" y1="${base}" y2="${base}" />`
          : svg`<rect x="${cx - bar / 2}" y="${base - height}" width="${bar}" height="${height}" rx="3"
              fill="${levelColor(level)}" />
            <text class="value" x="${cx}" y="${base - height - 3}">${mean.toFixed(1)}</text>`}
        <text class="tick" x="${cx}" y="${base + 12}">${level}</text>
        <text class="count" x="${cx}" y="${H - 2}">${days ? labels.days(days) : ""}</text>`;
    })}
    <line class="threshold" x1="${mark}" x2="${mark}" y1="${TOP}" y2="${base + 2}" />
    <text class="threshold-label" x="${mark + 3}" y="${TOP + 6}">${labels.threshold}</text>
  </svg>`;
}
