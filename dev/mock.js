const log = (text) => (document.getElementById("log").textContent += text + "\n");
// Simulated Pollen Planner snapshots. #dark for the dark theme, #en for English.
customElements.define("ha-card", class extends HTMLElement {});
window.addEventListener("error", (e) => log(`error: ${e.message}`));
window.addEventListener("unhandledrejection", (e) => log(`rejection: ${e.reason?.message ?? JSON.stringify(e.reason)}`));

const day = (ahead) => {
  const d = new Date();
  d.setDate(d.getDate() + ahead);
  return d.toLocaleDateString("sv"); // YYYY-MM-DD, local
};
function hours(peak) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return Array.from({ length: 48 }, (_, h) => {
    const time = new Date(start.getTime() + h * 3_600_000);
    const hour = h % 24;
    const wave = Math.max(0, Math.sin(((hour - 6) / 18) * Math.PI));
    return [time.toISOString(), Math.round(peak * (h < 24 ? 1 : 1.3) * wave * 10) / 10];
  });
}
function airing(list) {
  const now = Date.now();
  const candidates = list.filter(([t]) => {
    const time = Date.parse(t);
    const hour = new Date(time).getHours();
    return time >= now && time < now + 86_400_000 && hour >= 7 && hour <= 21;
  });
  candidates.sort((a, b) => a[1] - b[1] || Date.parse(a[0]) - Date.parse(b[0]));
  return candidates[0]?.[0] ?? null;
}
function journal() {
  const out = [];
  for (let i = 30; i >= 1; i--) {
    const level = 1 + ((i * 7) % 6);
    const score = Math.max(0, Math.min(5, level - 2 + ((i * 3) % 3) - 1));
    out.push({ date: day(-i), score, level, grains: level * 18, source: i % 4 ? "atmo_france" : "open_meteo" });
  }
  return out;
}

const season = hours(70);
const SNAPSHOTS = {
  season: {
    entry_id: "season", loaded: true, title: "Pollens", commune: "Angers", threshold: 4, max_symptoms: 5,
    days: [
      { date: day(0), level: 3, grains: 42, source: "atmo_france" },
      { date: day(1), level: 5, grains: 110, source: "atmo_france" },
      { date: day(2), level: 4, grains: 64, source: "open_meteo" },
    ],
    hours: season, airing: airing(season), read: { atmo_france: new Date().toISOString() },
    symptoms_today: 2, journal: journal(), symptoms_entity: "number.pollens_symptoms_today",
  },
  several: {
    entry_id: "several", loaded: true, title: "Pollens", commune: "Angers", threshold: 4, max_symptoms: 5,
    pollens: ["grass", "birch", "ragweed"],
    days: [
      { date: day(0), level: 5, grains: 260, source: "atmo_france", pollen: "birch", levels: { grass: 2, birch: 5, ragweed: 1 } },
      { date: day(1), level: 3, grains: 40, source: "atmo_france", pollen: "grass", levels: { grass: 3, birch: 2, ragweed: 1 } },
      { date: day(2), level: 2, grains: 8, source: "open_meteo", pollen: "grass", levels: { grass: 2, birch: 1, ragweed: 1 } },
    ],
    hours: season, airing: airing(season), read: { atmo_france: new Date().toISOString() },
    symptoms_today: null, journal: journal(), symptoms_entity: "number.pollens_symptoms_today",
  },
  winter: {
    entry_id: "winter", loaded: true, title: "Pollens", commune: "Angers", threshold: 4, max_symptoms: 5,
    days: [
      { date: day(0), level: 1, grains: 0, source: "atmo_france" },
      { date: day(1), level: 1, grains: 0, source: "atmo_france" },
      { date: day(2), level: 1, grains: 0, source: "atmo_france" },
    ],
    hours: hours(0), airing: airing(hours(0)), read: {}, symptoms_today: null, journal: [],
    symptoms_entity: "number.pollens_symptoms_today",
  },
};

function hass(entry) {
  return {
    states: {},
    language: location.hash.includes("en") ? "en" : "fr",
    locale: { language: location.hash.includes("en") ? "en" : "fr" },
    connection: {
      subscribeMessage(callback, message) {
        log(`subscribe ${JSON.stringify(message)}`);
        if (entry === "missing") return Promise.reject({ code: "not_found" });
        queueMicrotask(() => callback(structuredClone(SNAPSHOTS[entry])));
        return Promise.resolve(async () => log(`unsubscribe ${entry}`));
      },
    },
    callService(domain, service, data) {
      log(`${domain}.${service} ${JSON.stringify(data)}`);
      SNAPSHOTS[entry].symptoms_today = data.value;
      return Promise.resolve();
    },
  };
}

if (location.hash.includes("dark")) document.body.classList.add("dark");
if (location.hash.includes("wide")) document.body.classList.add("wide");
await import("../dist/pollen-planner-card.js");
const grid = document.getElementById("grid");
for (const entry of ["season", "several", "winter", "missing"]) {
  const card = document.createElement("pollen-planner-card");
  card.setConfig({ type: "custom:pollen-planner-card" });
  card.hass = hass(entry);
  // Wrapped as Home Assistant does: a direct child of the grid would be made a block, whatever its own display.
  const wrapper = document.createElement("div");
  wrapper.append(card);
  grid.append(wrapper);
}

