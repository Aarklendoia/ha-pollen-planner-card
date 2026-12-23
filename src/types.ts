export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
}

export interface Connection {
  subscribeMessage<T>(callback: (message: T) => void, message: Record<string, unknown>): Promise<() => Promise<void>>;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  connection: Connection;
  language?: string;
  locale?: { language: string };
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
}

export interface PollenCardConfig {
  type: string;
  /** Config entry of Pollen Planner; the first one when left out. */
  entry_id?: string;
  name?: string;
  show_hours?: boolean;
  show_symptoms?: boolean;
  show_season?: boolean;
}

export type Source = "atmo_france" | "open_meteo";
export type Pollen = "grass" | "birch" | "alder" | "olive" | "ragweed" | "mugwort";

export interface Day {
  date: string;
  level: number | null;
  grains: number | null;
  source: Source | null;
  /** Since 0.3: the pollen that sets the level, and the level of each one followed. */
  pollen?: Pollen | null;
  levels?: Partial<Record<Pollen, number | null>>;
}

export interface Noted {
  date: string;
  score: number;
  level: number | null;
  grains: number | null;
  source: Source | null;
}

/** What `pollen_planner/subscribe` sends: see the integration's docs/websocket.md. */
export interface Snapshot {
  entry_id: string;
  loaded: boolean;
  title?: string;
  commune?: string | null;
  threshold?: number;
  /** Since 0.3; grass alone before. */
  pollens?: Pollen[];
  max_symptoms?: number;
  days?: Day[];
  hours?: [string, number][];
  airing?: string | null;
  read?: Partial<Record<Source, string>>;
  symptoms_today?: number | null;
  journal?: Noted[];
  symptoms_entity?: string | null;
}
