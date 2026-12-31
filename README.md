# Health — Personal Health & Nutrition Tracker

A centralized platform for understanding and managing your daily nutrition. Track food consumption, monitor calorie intake, maintain a structured food log, and build a clearer picture of your dietary habits.

## Overview

Health is designed to make everyday nutrition tracking simple, structured, and measurable. It brings food logging, nutritional information, and daily consumption insights into one place, helping users stay aware of what they eat and how it contributes to their nutritional goals.

## Features

- **Daily Nutrition Tracking** — Maintain a structured daily record of meals and food consumption.
- **Food Database** — Browse food items with standardized serving sizes, quantities, and nutritional information.
- **Meal Management** — Add, organize, and review meals throughout the day.
- **Calorie Monitoring** — Track daily calorie consumption and understand nutritional intake.
- **Nutrition Insights** — Visualize consumption patterns and monitor progress over time.
- **Consumption History** — Maintain historical food logs for reviewing dietary habits.

## Product Direction

The application is being developed with a focus on:

- Simplified food and nutrition management.
- Accurate and consistent nutritional records.
- Clear visualizations of daily and historical consumption.
- Extensible health tracking capabilities.
- A foundation for future personalized insights and intelligent recommendations.

## Technology

| Component | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Backend | Python, Django |
| Database | PostgreSQL 17 |
| Infrastructure | Docker |

## Project Structure

```text
health-web-app/
├── apps/
│   ├── web/       # Web application
│   └── api/       # Backend API
├── docker-compose.yml
├── .env.example
└── README.md
```

## Getting Started

**Prerequisites:** Docker Desktop installed and running.

On Windows, start the frontend, backend, and PostgreSQL together from the project directory:

```powershell
.\start-health-app.ps1
```

The script creates `.env` from `.env.example` if needed, starts PostgreSQL in Docker, and opens separate terminals for the backend and frontend. It activates the backend's `apps\api\.venv` environment, applies database migrations, and frees port 3000 before starting Next.js on that exact port. To stop the services, close their terminals and run `docker compose down` from the project directory.

## Local Application

| Service | URL |
|---|---|
| Web Application | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| PostgreSQL | localhost:5433 |

---

*Built to make personal nutrition tracking more accessible, structured, and insightful.*
