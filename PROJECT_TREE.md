# Project Tree

```text
health-app/
├── apps/
│   ├── api/                         # Django REST API
│   │   ├── health_api/              # Django settings and root URLs
│   │   ├── health_app/              # Shared API utilities and URL wiring
│   │   ├── accounts/                # Account endpoints (auth, profile, logout)
│   │   ├── profiles/                # User health profiles
│   │   ├── foods/                   # Food catalog, images, favorites, seed command
│   │   ├── meals/                   # Meal logging and daily history
│   │   ├── nutrition/               # Nutrition calculations and aggregation
│   │   ├── Dockerfile               # Backend runtime image
│   │   ├── Jenkinsfile              # Backend pipeline
│   │   ├── manage.py
│   │   └── requirements.txt
│   └── web/                         # Next.js frontend
│       ├── src/
│       │   ├── app/                 # App Router routes
│       │   │   ├── (auth)/          # Login and registration
│       │   │   ├── (dashboard)/     # Authenticated section
│       │   │   │   ├── activity/ analytics/ dashboard/ fitness/
│       │   │   │   ├── foods/       # Catalog and [fullname] detail/edit
│       │   │   │   ├── goals/ health/ nutrition/ profile/ saved/ settings/
│       │   │   │   ├── layout.tsx   # Auth guard, sidebar, header, providers
│       │   │   │   ├── error.tsx    # Route-level error boundary
│       │   │   │   ├── loading.tsx  # Route-level loading UI
│       │   │   │   └── not-found.tsx
│       │   │   ├── error.tsx        # Top-level error boundary
│       │   │   ├── loading.tsx      # Top-level loading UI
│       │   │   ├── not-found.tsx
│       │   │   ├── layout.tsx
│       │   │   └── page.tsx         # Landing page
│       │   ├── components/          # Shared UI and feature components
│       │   │   ├── ui/              # Button, dialog, card, skeleton, etc.
│       │   │   ├── auth/            # Auth form primitives and branding
│       │   │   ├── dashboard/       # Dashboard widgets and meal dialog
│       │   │   ├── landing/         # Marketing sections
│       │   │   ├── layout/          # Header, sidebar, footer, page container
│       │   │   ├── providers/       # Theme and selected-date providers
│       │   │   └── charts/          # Chart components
│       │   ├── features/            # Feature modules with colocated boundaries
│       │   │   ├── activity/        # constants, hooks, services, types, utils
│       │   │   ├── analytics/       # constants, hooks, services, types, utils
│       │   │   ├── dashboard/       # useDashboard hook
│       │   │   └── water/           # constants, hooks, services, types, utils
│       │   ├── hooks/               # Shared hooks (useDebounce)
│       │   ├── lib/                 # API client, constants, food utils, theme
│       │   ├── types/               # Shared TypeScript types
│       │   └── globals.css
│       ├── Dockerfile               # Frontend runtime image
│       ├── Jenkinsfile              # Frontend pipeline
│       ├── public/                  # Static assets
│       ├── eslint.config.mjs
│       ├── next.config.ts
│       ├── package.json
│       ├── tsconfig.json
│       └── src/**/*.test.ts         # API cache and food utility tests
├── docs/                            # Backend and frontend documentation
├── infrastructure/
│   └── docker/                      # Docker-related infrastructure
├── scripts/                         # Project scripts
├── docker-compose.yml               # Local multi-service setup
├── JENKINS.md                       # Jenkins folder, jobs, and deployment setup
├── PROJECT_TREE.md                  # This file
├── README.md
├── start-health-app.ps1             # One-command local startup
└── .env.example                     # Environment variable template
```

Generated directories (`.venv`, `node_modules`, `.next`, `coverage`) and local environment files are intentionally omitted.