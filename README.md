# SafeAI Careers - Service Operations Dashboard

A take-home project for the SafeAI Careers engineering team. This dashboard turns 30 days of service usage data into a quick operations review, with service health metrics, filters, and data quality findings.

Made using Codex. Time spent: 1 hour and 8 minutes.

## Run locally

Requirements: Node.js and npm.

From the repository root:

```sh
npm install
npm run dev
```

`npm run dev` starts both the React dashboard and the Express API.

- Dashboard: http://localhost:5173
- API health: http://localhost:3001/api/health
- Usage data: http://localhost:3001/api/usage

The frontend proxies `/api` requests to the backend. The backend serves the dataset from a local JSON file. The root route does not serve the data.

## What the dashboard shows

- Total requests, with exact duplicate records excluded from rollups
- Weighted error rate, calculated as total errors divided by total requests
- Data quality finding count and a service latency trend when the recent 7-day average is rising
- Service health by region, requests, error rate, latest p95 latency, period cost, and finding count
- Service and region multi-select filters, date range filters, and search
- Anomalies in a separate view, with source values and a per-finding audit timeline

The findings control on a service row selects that service and opens its findings without reloading the page.

## Data handling

The provided dataset is kept at `backend/data/service-usage.json`. The dashboard flags issues for review while preserving the original source rows:

- Exact duplicate rows are excluded from totals and service rollups, but remain available in findings.
- Missing p95 latency is shown as missing. The dashboard does not fill in a value.
- Negative costs are preserved and flagged for review.
- Conflicting service labels and missing daily service rows are surfaced as findings.

Filters apply to the service table and findings. Search checks service, region, date, and finding details.

## Project layout

```text
frontend/
  src/
    app/          Theme setup
    components/   Shared dashboard controls and cards
    features/     Overview and anomaly views
    hooks/        Data loading hooks
    services/     API calls
    utils/        Formatting, summaries, anomaly detection, and filtering
backend/
  data/           Source usage JSON
  src/            Express API
```

The frontend uses React, Vite, Material UI, and Tailwind CSS. The API uses Node.js and Express. npm workspaces keep both apps in one repository.

## Checks

Run the Jest suite with:

```sh
npm test
```

Build the frontend for production with:

```sh
npm run build -w frontend
```

## One thing I would change

- Polish the interface with subtle animations and a custom calendar picker.
- Add sorting and pagination to the service table for easier review as the dataset grows.
