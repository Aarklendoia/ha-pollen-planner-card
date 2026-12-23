# Pollen Planner Card

A Lovelace card for [Pollen Planner](https://github.com/Aarklendoia/ha-pollen-planner): the pollen of today and the next two days, the best hour to air, your symptoms in one tap, and the season that shows from which level they start.

<p>
  <img src="docs/screenshot-light.png" alt="The card in the pollen season, light theme, in French" width="320" />
  <img src="docs/screenshot-dark.png" alt="The card in the pollen season, dark theme, in English" width="320" />
  <img src="docs/screenshot-winter.png" alt="The card out of season" width="320" />
</p>

- **Today's level** in Atmo France's colours (1 very low to 6 extremely high), with the grains per m³ and the source: Atmo France, or estimated from Open-Meteo when Atmo has nothing for that day.
- **Tomorrow and the day after**, outlined in red from your alert threshold on.
- **Several pollens** (with Pollen Planner 0.3 or later, when more than one is followed): the one that sets each day's level, and today's level of each.
- **Hour by hour**, today and tomorrow, with the current hour and the **best hour to air** (the hour with the least pollen in the next 24 hours, between 7:00 and 21:00).
- **Your symptoms**, from 0 to 5, noted in one tap. They stay in Home Assistant.
- **Your season**: the average symptoms by pollen level, over the days noted, beside your alert threshold. It shows whether the threshold suits you.

The card speaks French and English, following Home Assistant's language. It updates live: nothing to refresh.

## Requirements

The [Pollen Planner integration](https://github.com/Aarklendoia/ha-pollen-planner), version 0.2 or later: the card reads it through its `pollen_planner/subscribe` WebSocket command.

## Installation

### HACS (custom repository)

1. In HACS, open the menu, **Custom repositories**, add `https://github.com/Aarklendoia/ha-pollen-planner-card` as a **Dashboard**.
2. Install **Pollen Planner Card**, then reload the browser.

### Manual

1. Download `pollen-planner-card.js` from the [latest release](https://github.com/Aarklendoia/ha-pollen-planner-card/releases/latest) into `config/www/`.
2. In **Settings > Dashboards > Resources**, add `/local/pollen-planner-card.js` as a JavaScript module.

## Configuration

Add the card from the dashboard editor, or in YAML:

```yaml
type: custom:pollen-planner-card
```

| Option          | Default                       | Description                                      |
| --------------- | ----------------------------- | ------------------------------------------------ |
| `entry_id`      | the first Pollen Planner place | Config entry, when there is more than one place |
| `name`          | the commune                   | Title of the card                                |
| `show_hours`    | `true`                        | Show the hour-by-hour chart and the hour to air  |
| `show_symptoms` | `true`                        | Show the symptoms of the day                     |
| `show_season`   | `true`                        | Show the season                                  |

## Development

```bash
npm ci
npm run watch
python3 -m http.server 8765   # then http://localhost:8765/dev/index.html (#dark, #en)
```

`dev/mock.js` simulates a day in the season, a day out of season and a missing integration, and logs the subscriptions and service calls below the cards.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/): release-please derives the version, the changelog and the release from them, and the workflow attaches `pollen-planner-card.js` to the release.

## Attribution

Pollen data: Atmo France/AASQA (ODbL), and CAMS ENSEMBLE (Copernicus Atmosphere Monitoring Service) via Open-Meteo.
