# Project Tree

```text
health-app/
├── apps/
│   ├── api/                         # Django REST API
│   │   ├── health_api/              # Django settings and root URLs
│   │   ├── health_app/              # Shared API utilities and URL wiring
│   │   ├── accounts/                # Account endpoints
│   │   ├── profiles/                # User health profiles
│   │   ├── foods/                   # Food catalog and seed command
│   │   ├── meals/                   # Meal logging
│   │   ├── nutrition/               # Nutrition calculations and aggregation
│   │   ├── Dockerfile               # Backend runtime image
│   │   ├── Jenkinsfile              # Backend pipeline
│   │   ├── manage.py
│   │   └── requirements.txt
│   └── web/                         # Next.js frontend
│       ├── src/
│       │   ├── app/                 # Routes: auth and dashboard sections
│       │   ├── components/          # Shared UI and dashboard components
│       │   ├── lib/                 # Frontend utilities and constants
│       │   └── types/               # Shared TypeScript types
│       ├── Dockerfile               # Frontend runtime image
│       ├── Jenkinsfile              # Frontend pipeline
│       ├── public/                  # Static assets
│       ├── package.json
│       └── next.config.ts
├── docs/                            # Backend and frontend documentation
├── infrastructure/
│   └── docker/                      # Docker-related infrastructure
├── scripts/                         # Project scripts
├── docker-compose.yml               # Local multi-service setup
├── JENKINS.md                       # Jenkins folder, jobs, and deployment setup
├── README.md
└── .env.example                     # Environment variable template
```

Generated directories (`.venv`, `node_modules`, `.next`) and local environment files are intentionally omitted.
