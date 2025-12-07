# Orange.Dashboard

Orange.Dashboard is a customizable dashboard application for visualizing data through charts and tables. Perfect for monitoring servers, network traffic, or any time-series data. It supports multiple dashboard configurations, various chart types (bar, line, pie), and data tables with conditional formatting.

Live demo: https://orange-dashboard.michaelkelner.com/

## Features

- **Multiple Dashboard Support**: Configure and switch between multiple dashboards
- **Chart Types**: Bar charts, line charts, pie charts, and data tables
- **Data Sources**: Support for TSV, CSV, and JSON data formats
- **Auto-refresh**: Configurable automatic data refresh for real-time monitoring
- **Conditional Formatting**: Table cells with status-based coloring (positive, warning, negative, etc.)

## Prerequisites

- Node.js (version 18 or higher recommended)
- npm or yarn package manager

## Installation

1. Clone the repository:
```bash
git clone https://github.com/charger88/orange-dashboard.git
cd orange-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Create environment configuration:
```bash
cp .env.example .env
```

## Configuration

### Environment Variables (.env)

Create a `.env` file in the root directory:

```env
VITE_API_CONFIG_URL=http://localhost:5173/example/config.json
```

**Configuration:**
- `VITE_API_CONFIG_URL`: URL pointing to the main configuration JSON file. This file defines all available dashboards. You can host it similar to the example or you can host on some other web server. 

### Main Configuration File

The main configuration file (e.g., `public/example/config.json`) defines the overall application structure:

```json
{
    "name": "Orange.Dashboard Demo",
    "dashboards": {
        "servers": {
            "url": "servers-dashboard-config.json",
            "name": "Servers monitoring"
        },
        "traffic": {
            "url": "traffic-dashboard-config.json",
            "name": "Internet traffic"
        }
    },
    "config_profiles": {
        "traffic": {
            "sources": [
                { "property": "bytes", "color": "#80ff80" }
            ],
            "xAxis": {
                "label": ["secondsToTime", "en-US", { "hour": "2-digit", "minute": "2-digit" }],
                "source": "timestamp"
            },
            "yAxis": {
                "label": ["numberValue", 0.00000011920929, " MBit", "en-US", { "maximumFractionDigits": 0 }],
                "min": 0,
                "lines": true
            }
        }
    }
}
```

**Main Config Properties:**
- `name`: Application title displayed in the header
- `dashboards`: Object mapping dashboard IDs to their configuration URLs
  - Each dashboard has a `url` pointing to its configuration file
  - Each dashboard has a `name` for display purposes
- `config_profiles` (optional): Reusable configuration profiles that can be applied by the individual gauges (in dashboard configuration files)

### Dashboard Configuration Files

Each dashboard has its own configuration file (e.g., `public/example/servers-dashboard-config.json`):

```json
{
    "name": "Servers monitoring",
    "gauges": [{
        "name": "Servers",
        "width": 65,
        "source": {
            "type": "tsv",
            "url": "data/servers.tsv",
            "refresh": 30
        },
        "type": "table",
        "profile": "optional-profile-name",
        "config": {
            "columns": ["Time", "Hostname", "Ping, ms"],
            "statusOrder": ["negative", "warning"],
            "formatters": {
                "Time": ["secondsToDateTime", "en-US"]
            },
            "conditions": [
                {
                    "column": "Ping, ms",
                    "value": 50,
                    "status": "warning",
                    "operator": ">"
                }
            ]
        }
    }]
}
```

**Dashboard Config Properties:**
- `name`: Dashboard title
- `gauges`: Array of gauges (widgets)

**Gauge Configuration:**
- `name`: Gauge title
- `width` (optional): Width percentage (0-100, 100 is default) - will be ignored on the smaller screens
- `source`: Data source configuration
  - `type`: Data format - `"tsv"`, `"csv"`, or `"json"`
  - `url`: URL to fetch data from
  - `refresh` (optional): Auto-refresh interval in seconds
- `type`: Visualization type - `"table"`, `"bar"`, `"line"`, or `"pie"`
- `profile` (optional): Reference to a config profile from main config
- `config`: Type-specific configuration (see below)

### Chart Configuration (Bar/Line Charts)

For `type: "bar"` or `type: "line"`:

```json
"config": {
    "sources": [
        { "property": "bytes", "color": "#80ff80" }
    ],
    "xAxis": {
        "label": ["secondsToTime", "en-US", { "hour": "2-digit", "minute": "2-digit" }],
        "source": "timestamp"
    },
    "yAxis": {
        "label": ["numberValue", 1, " units", "en-US", { "maximumFractionDigits": 2 }],
        "min": 0,
        "max": 100,
        "lines": true
    },
    "showDetails": {
        "message": ["Date: {timestamp}", "Value: {bytes}"],
        "formatters": {
            "timestamp": ["secondsToDateTime", "en-US"],
            "bytes": ["numberValue", 1, " bytes"]
        }
    },
    "showLegend": true,
    "renderConfig": {
    }
}
```

You can find more more options for `xAxis` and `yAxis` in Orange.Charts documentation: https://github.com/charger88/orange-charts?tab=readme-ov-file#config-orangechartabstractaxis-config

In `renderConfig` you can define some options for the chart in general - see Orange.Charts documentation: https://github.com/charger88/orange-charts?tab=readme-ov-file#view-orangechartabstractrender-view-orangechartabstracttostringview


**Chart Config Properties:**
- `sources`: Array of data properties to plot with optional colors
- `xAxis`: X-axis configuration
  - `source`: Property name for x-axis values
  - `label`: Formatter for axis labels (see Formatters below)
- `yAxis`: Y-axis configuration
  - `min`/`max`: Axis range
  - `lines`: Show grid lines
  - `label`: Formatter for axis labels
- `showDetails`: Tooltip configuration
  - `message`: Template strings or array of strings
  - `formatters`: Property-specific formatters
- `showLegend`: Show chart legend (only elements with explicitly defined colors will appear)
- `renderConfig`: Chart view configuration

### Pie Chart Configuration

For `type: "pie"`:

```json
"config": {
    "sources": [{
        "property": "status",
        "value": "count",
        "mapping": {
            "Operational": "#80ff80",
            "Slow": "#ffcc80",
            "Problematic": "#ff8080"
        }
    }],
    "showDetails": {
        "message": "{label}: {value}"
    },
    "renderConfig": {
    }
}
```

**Pie Chart Properties:**
- `sources`: Array with single source configuration
  - `property`: Property name for categories
  - `value`: Property name for values
  - `mapping`: Color mapping for categories
- `showDetails`: Tooltip configuration
- `showLegend`: Show chart legend (only elements with explicitly defined colors will appear)
- `renderConfig`: Chart view configuration

### Table Configuration

For `type: "table"`:

```json
"config": {
    "columns": ["Time", "Hostname", "Status"],
    "statusOrder": ["negative", "warning", "positive"],
    "formatters": {
        "Time": ["secondsToDateTime", "en-US"],
        "Value": ["numberValue", 1, " units"]
    },
    "conditions": [
        {
            "column": "Status",
            "value": "offline",
            "status": "negative",
            "operator": "="
        },
        {
            "column": "Ping, ms",
            "value": 50,
            "status": "warning",
            "operator": ">"
        }
    ]
}
```

**Table Config Properties:**
- `columns` (optional): Array of column names to display (if omitted, shows all)
- `statusOrder` (optional): Order for sorting rows by status
- `formatters`: Column-specific value formatters
- `conditions`: Array of conditional formatting rules
  - `column`: Column name to check
  - `value`: Value to compare against
  - `status`: Status to apply - `"positive"`, `"normal"`, `"warning"`, `"negative"`, `"not-important"`, `"hidden"`
  - `operator` (optional): Comparison operator - `"="`, `"!="`, `"<"`, `"<="`, `">"`, `">="` (default: `"="`)

### Formatters

Formatters are arrays with the format: `[formatterName, ...args]`

Available formatters:
- `["secondsToTime", "locale", options]`: Format Unix timestamp to time
    - For `options` see: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleTimeString#options
- `["secondsToDate", "locale", options]`: Format Unix timestamp to date
    - For `options` see: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleDateString#options
- `["secondsToDateTime", "locale", options]`: Format Unix timestamp to date and time
    - For `options` see: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleString#options
- `["numberValue", multiplier, suffix, "locale", options]`: Format numbers with multiplier and suffix.
  - Example: `["numberValue", 0.0009765625, " KB", "en-US", { "maximumFractionDigits": 2 }]`
  - For `options` see: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toLocaleString#options

For `locale` you should use locales like defined in JavaScript (e.g. `en-US`).

### Data Source Formats

**TSV (Tab-Separated Values):**
```tsv
Time	Hostname	Ping, ms
1764824222	server1.local	23
1764824223	server2.local	45
```

**CSV (Comma-Separated Values):**
```csv
Time,Hostname,"Ping, ms"
1764824222,server1.local,23
1764824223,server2.local,45
```

**JSON:**
```json
[
    {"Time": 1764824222, "Hostname": "server1.local", "Ping, ms": 23},
    {"Time": 1764824223, "Hostname": "server2.local", "Ping, ms": 45}
]
```

## Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or another port if 5173 is in use).

## Building for Production

Build the application:

```bash
npm run build
```

This creates optimized production files in the `build/client` directory. You can host them via any web server you wish.

## License

This project is licensed under MIT License.

### Exceptions

- The SVG icons in `app/assets/icons` are derived from Google's Material Symbols and licensed under Apache 2.0 license

## Support

For issues and questions:
- GitHub Issues: https://github.com/charger88/orange-dashboard
- Documentation: This README

## Technology Stack

- React
- React Router
- Vite
- Tailwind CSS
- TypeScript
- Orange.Charts
