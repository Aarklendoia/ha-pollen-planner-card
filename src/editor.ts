import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { HomeAssistant, PollenCardConfig } from "./types";
import { localizer, type LocalizeKey } from "./localize";

const SCHEMA = [
  { name: "entry_id", selector: { config_entry: { integration: "pollen_planner" } } },
  { name: "name", selector: { text: {} } },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "show_hours", selector: { boolean: {} } },
      { name: "show_symptoms", selector: { boolean: {} } },
      { name: "show_season", selector: { boolean: {} } },
    ],
  },
];

const LABELS: Record<string, LocalizeKey> = {
  entry_id: "config_entry",
  name: "config_name",
  show_hours: "config_hours",
  show_symptoms: "config_symptoms",
  show_season: "config_season",
};

const SHOWN = ["show_hours", "show_symptoms", "show_season"] as const;

@customElement("pollen-planner-card-editor")
export class PollenPlannerCardEditor extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @state() private _config?: PollenCardConfig;

  setConfig(config: PollenCardConfig): void {
    this._config = config;
  }

  protected render() {
    if (!this.hass || !this._config) return nothing;
    const t = localizer(this.hass.locale?.language ?? this.hass.language);
    const data: Record<string, unknown> = { ...this._config };
    for (const key of SHOWN) data[key] = this._config[key] !== false;
    return html`<ha-form
      .hass=${this.hass}
      .data=${data}
      .schema=${SCHEMA}
      .computeLabel=${(item: { name: string }) => (LABELS[item.name] ? t(LABELS[item.name]) : item.name)}
      @value-changed=${this._changed}
    ></ha-form>`;
  }

  private _changed(event: CustomEvent): void {
    const config: Record<string, unknown> = { ...event.detail.value };
    // Only what differs from the defaults is written to the card's YAML.
    for (const key of SHOWN) if (config[key] !== false) delete config[key];
    for (const key of ["entry_id", "name"]) if (!config[key]) delete config[key];
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "pollen-planner-card-editor": PollenPlannerCardEditor;
  }
}
