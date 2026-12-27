import { css } from "lit";

/** The amber and blue of the integration's icon, beside Atmo France's level colours. */
export const styles = css`
  :host {
    /* An inline element measures 0 wide to the ResizeObserver: the charts would stay at their minimum. */
    display: block;
    --pp-amber: #f2a900;
    --pp-blue: #2163c9;
    --pp-red: #d62828;
  }
  ha-card {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }
  .name {
    font-size: 1.15em;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .title {
    color: var(--secondary-text-color);
    font-size: 0.9em;
    white-space: nowrap;
  }
  .message {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .big {
    font-size: 1.5em;
    font-weight: 500;
    line-height: 1.2;
  }
  .sub,
  .hint,
  .source {
    color: var(--secondary-text-color);
  }
  .source,
  .hint {
    font-size: 0.85em;
  }
  .hero {
    display: grid;
    grid-template-columns: 72px 1fr;
    gap: 16px;
    align-items: center;
  }
  .badge {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 2em;
    font-weight: 600;
  }
  .status {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .pollens {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 10px;
    border-radius: 12px;
    font-size: 0.85em;
    background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
  }
  .chip .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }
  .days {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .day {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 8px;
    border-radius: 10px;
    background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
  }
  .day.alert {
    box-shadow: inset 0 0 0 2px var(--pp-red);
  }
  .swatch {
    flex: none;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-weight: 600;
  }
  .label {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .when {
    font-size: 0.85em;
    color: var(--secondary-text-color);
    text-transform: capitalize;
  }
  .by {
    font-size: 0.85em;
    color: var(--secondary-text-color);
  }
  .what {
    font-weight: 500;
  }
  .warn {
    font-size: 0.8em;
    color: var(--pp-red);
  }
  section {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  h3 {
    margin: 0;
    font-size: 1em;
    font-weight: 500;
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  h3 .done {
    font-weight: 400;
    font-size: 0.9em;
    color: var(--secondary-text-color);
  }
  .row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .airing .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--pp-blue);
    flex: none;
  }
  .chart {
    max-width: 100%;
    display: block;
    overflow: visible;
  }
  .chart text {
    font-size: 11px;
    fill: var(--secondary-text-color);
    text-anchor: middle;
  }
  .chart text.day {
    text-anchor: start;
  }
  .chart .axis {
    stroke: var(--divider-color, #e0e0e0);
  }
  .chart .midnight {
    stroke: var(--divider-color, #e0e0e0);
    stroke-dasharray: 2 3;
  }
  .chart .area {
    fill: var(--pp-amber);
    fill-opacity: 0.25;
  }
  .chart .line {
    fill: none;
    stroke: var(--pp-amber);
    stroke-width: 1.5;
  }
  .chart .now {
    stroke: var(--primary-text-color);
    stroke-opacity: 0.5;
  }
  .chart .airing {
    fill: var(--pp-blue);
    stroke: var(--card-background-color, #fff);
    stroke-width: 2;
  }
  .chart .value {
    fill: var(--primary-text-color);
  }
  .chart .empty {
    stroke: var(--divider-color, #e0e0e0);
    stroke-width: 2;
  }
  .chart .threshold {
    stroke: var(--pp-red);
    stroke-dasharray: 3 3;
  }
  .chart .threshold-label {
    fill: var(--pp-red);
    text-anchor: start;
  }
  .scores {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 6px;
  }
  button {
    font: inherit;
    color: inherit;
    border: none;
    cursor: pointer;
    border-radius: 10px;
    padding: 6px 2px;
    background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-width: 0;
  }
  button:disabled {
    cursor: progress;
    opacity: 0.6;
  }
  button.picked {
    background: var(--pp-amber);
    color: #1c1c1c;
  }
  button .n {
    font-weight: 600;
    font-size: 1.1em;
  }
  button .word {
    font-size: 0.7em;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }
  .error {
    color: var(--error-color, var(--pp-red));
    font-size: 0.9em;
  }
`;
