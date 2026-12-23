import { LitElement, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { Day, HomeAssistant, Pollen, PollenCardConfig, Snapshot } from "./types";
import { localizer, type LocalizeKey, type Localizer } from "./localize";
import { levelColor, levelInk } from "./levels";
import { byLevel, hoursChart, seasonChart } from "./charts";
import { styles } from "./styles";
import "./editor";

const VERSION = "0.1.0"; // x-release-please-version
/** How often the current hour is redrawn. */
const TICK_MS = 60_000;
/** How long a failed note stays shown. */
const FEEDBACK_MS = 4_000;
/** ha-card's padding, in styles.ts. */
const PADDING = 16;

console.info(`%c POLLEN-PLANNER-CARD %c ${VERSION} `, "color:#fff;background:#f2a900;font-weight:700", "color:#f2a900");

@customElement("pollen-planner-card")
export class PollenPlannerCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: PollenCardConfig;
  @state() private _snapshot?: Snapshot;
  @state() private _missing = false;
  @state() private _busy = false;
  @state() private _failed = false;
  @state() private _now = Date.now();
  /** Width of the card's content, for the charts. */
  @state() private _width = 320;
  private _resize?: ResizeObserver;
  private _unsubscribe?: Promise<() => Promise<void>>;
  private _subscribedTo?: string;
  private _connection?: HomeAssistant["connection"];
  private _timer?: number;
  private _failedTimer?: number;

  static styles = styles;

  static getConfigElement() {
    return document.createElement("pollen-planner-card-editor");
  }

  static getStubConfig(): Partial<PollenCardConfig> {
    return {};
  }

  setConfig(config: PollenCardConfig): void {
    if (!config) throw new Error("Invalid configuration");
    if (this._config?.entry_id !== config.entry_id) this._unsubscribeNow();
    this._config = config;
  }

  getCardSize(): number {
    const c = this._config;
    return 3 + (c?.show_hours !== false ? 2 : 0) + (c?.show_symptoms !== false ? 1 : 0) + (c?.show_season !== false ? 2 : 0);
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._timer = window.setInterval(() => (this._now = Date.now()), TICK_MS);
    this._resize = new ResizeObserver(([entry]) => {
      const width = Math.max(200, Math.floor(entry.contentRect.width) - 2 * PADDING);
      if (width !== this._width) this._width = width;
    });
    this._resize.observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearInterval(this._timer);
    window.clearTimeout(this._failedTimer);
    this._resize?.disconnect();
    this._unsubscribeNow();
  }

  /** Everything comes through the subscription: hass only matters for the connection and the language. */
  protected shouldUpdate(changed: PropertyValues): boolean {
    if ([...changed.keys()].some((key) => key !== "hass")) return true;
    const old = changed.get("hass") as HomeAssistant | undefined;
    return !old || old.connection !== this.hass?.connection || old.locale !== this.hass?.locale;
  }

  protected updated(): void {
    this._subscribe();
  }

  private _subscribe(): void {
    if (!this.hass || !this._config || !this.isConnected) return;
    // Asked once per connection and entry, even when refused: a refusal is not retried on each render.
    const key = this._config.entry_id ?? "";
    if (this._subscribedTo === key && this._connection === this.hass.connection) return;
    this._unsubscribeNow();
    this._subscribedTo = key;
    this._connection = this.hass.connection;
    const message: Record<string, unknown> = { type: "pollen_planner/subscribe" };
    if (this._config.entry_id) message.entry_id = this._config.entry_id;
    this._unsubscribe = this.hass.connection.subscribeMessage<Snapshot>((snapshot) => {
      this._snapshot = snapshot;
      this._missing = false;
    }, message);
    this._unsubscribe.catch(() => {
      this._missing = true;
    });
  }

  private _unsubscribeNow(): void {
    this._unsubscribe?.then((unsubscribe) => unsubscribe()).catch(() => undefined);
    this._unsubscribe = undefined;
    this._subscribedTo = undefined;
    this._snapshot = undefined;
  }

  private get _lang(): string | undefined {
    return this.hass?.locale?.language ?? this.hass?.language;
  }

  private get _t(): Localizer {
    return localizer(this._lang);
  }

  protected render(): TemplateResult | typeof nothing {
    if (!this._config || !this.hass) return nothing;
    const t = this._t;
    const shown = this._snapshot;
    if (this._missing || !shown?.loaded || !shown.days) {
      return html`<ha-card>
        <div class="message">
          <div class="big">${this._missing ? t("not_found") : t("loading")}</div>
          ${this._missing ? html`<div class="sub">${t("not_found_hint")}</div>` : nothing}
        </div>
      </ha-card>`;
    }
    const pollens = shown.pollens?.length ? shown.pollens : (["grass"] as Pollen[]);
    const several = pollens.length > 1;
    const title = several ? t("title_many") : t(`title_${pollens[0]}` as LocalizeKey);
    const name = this._config.name || shown.commune || shown.title || title;
    return html`<ha-card>
      <div class="head">
        <div class="name">${name}</div>
        <div class="title">${title}</div>
      </div>
      ${this._renderDays(shown.days, shown.threshold ?? 4, several ? pollens : [])}
      ${this._config.show_hours !== false ? this._renderHours(shown) : nothing}
      ${this._config.show_symptoms !== false ? this._renderSymptoms(shown) : nothing}
      ${this._config.show_season !== false ? this._renderSeason(shown) : nothing}
    </ha-card>`;
  }

  private _levelName(level: number | null): string {
    return level ? this._t(`level_${level}` as LocalizeKey) : this._t("unknown");
  }

  private _dayName(day: Day, index: number): string {
    if (index === 0) return this._t("today");
    if (index === 1) return this._t("tomorrow");
    return new Date(`${day.date}T12:00:00`).toLocaleDateString(this._lang, { weekday: "long" });
  }

  private _pollenName(pollen: Pollen): string {
    return this._t(`pollen_${pollen}` as LocalizeKey);
  }

  /** With several pollens followed, the one that sets the day's level. */
  private _mostly(day: Day, several: boolean): string | undefined {
    return several && day.pollen && (day.level ?? 0) > 1
      ? this._t("mostly", { pollen: this._pollenName(day.pollen).toLowerCase() })
      : undefined;
  }

  /** `pollens`: those followed, only when there are several. */
  private _renderDays(days: Day[], threshold: number, pollens: Pollen[]): TemplateResult {
    const t = this._t;
    const several = pollens.length > 1;
    const [today, ...next] = days;
    const sub =
      today.grains === 0
        ? t(several ? "no_pollen" : "no_grains")
        : (this._mostly(today, several) ??
          (today.grains !== null ? t("grains", { n: Math.round(today.grains) }) : ""));
    return html`
      <div class="hero">
        <div class="badge" style="background:${levelColor(today.level)};color:${levelInk(today.level)}">
          ${today.level ?? "–"}
        </div>
        <div class="status">
          <div class="big">${this._levelName(today.level)}</div>
          <div class="sub">${sub}</div>
          ${today.source ? html`<div class="source">${t(`source_${today.source}` as LocalizeKey)}</div>` : nothing}
        </div>
      </div>
      ${several
        ? html`<div class="pollens">
            ${pollens.map((pollen) => {
              const level = today.levels?.[pollen] ?? null;
              return html`<span class="chip">
                <span class="dot" style="background:${levelColor(level)}"></span>
                ${this._pollenName(pollen)} ${level ?? "–"}
              </span>`;
            })}
          </div>`
        : nothing}
      <div class="days">
        ${next.map((day, i) => {
          const alert = day.level !== null && day.level >= threshold;
          return html`<div class="day ${alert ? "alert" : ""}">
            <span class="swatch" style="background:${levelColor(day.level)};color:${levelInk(day.level)}"
              >${day.level ?? "–"}</span
            >
            <span class="label">
              <span class="when">${this._dayName(day, i + 1)}</span>
              <span class="what">${this._levelName(day.level)}</span>
              ${this._mostly(day, several) ? html`<span class="by">${this._mostly(day, several)}</span>` : nothing}
              ${alert ? html`<span class="warn">${t("alert", { n: threshold })}</span>` : nothing}
            </span>
          </div>`;
        })}
      </div>
    `;
  }

  private _renderHours(shown: Snapshot): TemplateResult {
    const t = this._t;
    const hours = shown.hours ?? [];
    const airing = shown.airing ? Date.parse(shown.airing) : undefined;
    return html`<section>
      <h3>${t("hours")}</h3>
      ${hours.length
        ? hoursChart(hours, this._now, airing, { today: t("today"), tomorrow: t("tomorrow") }, this._width)
        : html`<div class="hint">${t("no_hours")}</div>`}
      <div class="row airing">
        <span class="dot"></span>
        ${airing !== undefined ? t("air_at", { when: this._when(airing) }) : t("no_airing")}
      </div>
    </section>`;
  }

  private _when(time: number): string {
    const date = new Date(time);
    const hour = date.toLocaleTimeString(this._lang, { hour: "2-digit", minute: "2-digit" });
    const today = new Date(this._now).toDateString() === date.toDateString();
    return today ? hour : `${this._t("tomorrow").toLowerCase()} ${hour}`;
  }

  private _renderSymptoms(shown: Snapshot): TemplateResult | typeof nothing {
    const t = this._t;
    if (!shown.symptoms_entity) return nothing;
    const max = shown.max_symptoms ?? 5;
    const scores = Array.from({ length: max + 1 }, (_, i) => i);
    return html`<section>
      <h3>
        ${t("symptoms")}
        ${shown.symptoms_today !== null && shown.symptoms_today !== undefined
          ? html`<span class="done">✓ ${t("noted")}</span>`
          : nothing}
      </h3>
      <div class="scores" role="radiogroup" aria-label=${t("symptoms")}>
        ${scores.map(
          (score) => html`<button
            role="radio"
            aria-checked=${shown.symptoms_today === score ? "true" : "false"}
            class=${shown.symptoms_today === score ? "picked" : ""}
            ?disabled=${this._busy}
            @click=${() => this._note(score)}
          >
            <span class="n">${score}</span>
            <span class="word">${t(`symptoms_${score}` as LocalizeKey)}</span>
          </button>`,
        )}
      </div>
      ${this._failed ? html`<div class="error">${t("failed")}</div>` : nothing}
    </section>`;
  }

  private async _note(score: number): Promise<void> {
    const entity = this._snapshot?.symptoms_entity;
    if (!entity || !this.hass) return;
    this._busy = true;
    try {
      await this.hass.callService("number", "set_value", { entity_id: entity, value: score });
    } catch {
      this._failed = true;
      window.clearTimeout(this._failedTimer);
      this._failedTimer = window.setTimeout(() => (this._failed = false), FEEDBACK_MS);
    } finally {
      this._busy = false;
    }
  }

  private _renderSeason(shown: Snapshot): TemplateResult {
    const t = this._t;
    const journal = (shown.journal ?? []).filter((noted) => noted.level !== null);
    return html`<section>
      <h3>${t("season")}</h3>
      ${journal.length
        ? html`${seasonChart(
              byLevel(journal),
              shown.max_symptoms ?? 5,
              shown.threshold ?? 4,
              {
                threshold: t("threshold"),
                days: (n) => t("days_noted", { n }),
              },
              this._width,
            )}
            <div class="hint">
              ${journal.length === 1 ? t("season_hint_one") : t("season_hint", { n: journal.length })}
            </div>`
        : html`<div class="hint">${t("season_empty")}</div>`}
    </section>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "pollen-planner-card": PollenPlannerCard;
  }
  interface Window {
    customCards?: { type: string; name: string; description: string; preview?: boolean; documentationURL?: string }[];
  }
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "pollen-planner-card",
  name: "Pollen Planner",
  // Registered on load, before hass: the page's language (set by Home Assistant), else the browser's.
  description: localizer(document.documentElement.lang || navigator.language)("card_description"),
  preview: true,
  documentationURL: "https://github.com/Aarklendoia/ha-pollen-planner-card",
});
