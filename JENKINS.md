# Jenkins Pipelines

## Jenkins Folder and Jobs

Create a Jenkins Folder named `Health App` with two Pipeline jobs:

| Job | Pipeline script path | Responsibility |
| --- | --- | --- |
| `Health App - Frontend` | `apps/web/Jenkinsfile` | Next.js lint, build, image, optional deployment |
| `Health App - Backend` | `apps/api/Jenkinsfile` | Django checks, tests, image, optional deployment |

Configure each job as **Pipeline script from SCM**, pointing to this monorepo. Set the branch specifier independently on each job; both can use the shared integration branch by default. Keep the script paths above relative to the repository root. The configured SCM checkout supplies the job's branch to `checkout scm`.

Both jobs use the existing `health-app` Jenkins agent label. That agent needs Git, Node.js 22 and npm for the frontend; Python 3.12 for the backend; and Docker with the Compose plugin for image building. No Jenkins server configuration or application architecture changes are required.

## Deployment

Both jobs define `DEPLOY_ENABLED`, defaulting to `false`. Builds validate and create uniquely tagged images without deploying unless an operator explicitly enables this parameter.

The deployment stages run Compose from the monorepo root and update only the selected app service with `--no-deps --no-build`. PostgreSQL remains centrally managed by the root Compose file and is not restarted by either app deployment. The Docker daemon/context available to the Jenkins agent must point to the intended deployment host.

For backend deployment, add Jenkins Secret Text credentials with IDs `health-app-django-secret-key` and `health-app-db-password`. Configure the database name and user in the deployment environment or root `.env`; keep secrets in Jenkins credentials or a protected environment file, not in source control. The backend image uses Gunicorn. No deployment runs automatically from a push or branch update.

The root `docker-compose.yml` remains the shared local/deployment definition. Frontend and backend have separate Dockerfiles, image names, and tags. Redis is not currently part of this repository's Compose configuration and is not added by these pipelines.