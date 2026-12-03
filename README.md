# MatchIT Backend

<p align="center">
  <a href="https://nestjs.com/" target="_blank">
    <img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" />
  </a>
</p>

<p align="center">
  A progressive <a href="https://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.
</p>

## Description

MatchIT Backend is a NestJS and TypeScript backend application.

## Requirements

Before installing MatchIT Backend, make sure the following tools are installed:

- Node.js (LTS version)
- npm
- Docker Desktop
- Git

Docker Desktop must be running before starting the installation.

## Project setup

Clone the repository and install the dependencies:

```powershell
npm install
```

## Environment configuration

Create your local `.env` file using `.env.example` as a reference.

Configure the required environment variables for your environment, including:

- Database connection (`DATABASE_URL`)
- Authentication and JWT configuration
- Application environment and port
- CORS configuration
- Other required application settings

Never commit production secrets, passwords, or private keys to version control.

The first administrator account is created interactively during installation. Administrator credentials do not need to be configured in `.env`.

## MatchIT installation

MatchIT provides a centralized installation command that prepares the backend and its database.

Make sure Docker Desktop is running and your `.env` file is configured.

Run:

```powershell
npm run install:matchit
```

The installer performs the following steps:

1. Starts the PostgreSQL Docker service.
2. Waits until PostgreSQL is ready.
3. Generates the Prisma Client.
4. Applies pending database migrations.
5. Executes the base database seed.
6. Checks whether an administrator account already exists.
7. Builds the backend application.

### Initial administrator setup

During the first installation, if no administrator exists, the installer asks for:

- Administrator email address
- Administrator password
- Password confirmation

The password is entered through hidden terminal input and must contain at least 12 characters.

The password is securely hashed before it is stored in the database.

If an administrator already exists, the installer skips the interactive setup and does not overwrite the existing administrator.

### Re-running the installer

The installation command can safely be executed again:

```powershell
npm run install:matchit
```

The installer applies only pending migrations and checks for an existing administrator.

It does not reset or delete existing database data.

If installation fails, resolve the reported issue and run the installation command again.

## Compile and run the project

After installation, start the backend using one of the following commands:

```powershell
# Development
npm run start

# Watch mode
npm run start:dev

# Production mode
npm run start:prod
```

## Authentication Rate Limiting

The API applies rate limits to authentication endpoints to help protect against brute-force login attempts and registration abuse.

Default limits:

- **Login** (`POST /api/v1/auth/login`): 5 requests per 60 seconds per client IP.
- **Registration** (`POST /api/v1/auth/register`): 3 requests per 60 seconds per client IP.
- Requests exceeding a limit receive HTTP `429 Too Many Requests`.

The limits can be configured using the following environment variables:

| Variable | Default | Description |
| ---------------------- | ------: | ---------------------------------------------- |
| `AUTH_LOGIN_TTL_MS` | `60000` | Login rate-limit window in milliseconds |
| `AUTH_LOGIN_LIMIT` | `5` | Maximum login requests per window |
| `AUTH_REGISTER_TTL_MS` | `60000` | Registration rate-limit window in milliseconds |
| `AUTH_REGISTER_LIMIT` | `3` | Maximum registration requests per window |

All four values must be positive safe integers. The default rate-limit window is 60 seconds.

### Reverse Proxy and Client IP Security

Rate limiting relies on the client IP address reported by the HTTP server. The application must not blindly trust client-supplied `X-Forwarded-For` headers.

If the API runs behind a reverse proxy or load balancer, ensure that:

- The proxy removes or overwrites untrusted incoming forwarding headers.
- The application trusts forwarding information only from explicitly trusted proxy infrastructure.
- The application cannot be reached directly by clients who could bypass the trusted proxy.
- Proxy trust settings match the actual deployment topology.

Do not enable broad proxy trust without verifying the deployment configuration. Incorrect proxy trust can allow clients to spoof their IP address and bypass IP-based rate limits.

## Local Development & E2E Testing

### First-time setup

After cloning the repository, install the dependencies:

```powershell
npm install
```

To prepare the local E2E testing environment and run the complete E2E test suite, execute:

```powershell
npm run test:e2e:local
```

This command automatically:

- Starts the dedicated local PostgreSQL test container.
- Waits until PostgreSQL is ready.
- Creates the isolated E2E database if it does not exist.
- Applies all Prisma migrations.
- Runs the base database seed.
- Creates the required E2E test fixtures.
- Executes the complete E2E test suite.

**Requirements:**

- Docker Desktop must be installed and running.
- Node.js and npm must be installed.
- Local port 5434 must be available.

No manual PowerShell environment variables or database setup are required.

### Running E2E tests during development

After the initial setup, run:

```powershell
npm run test:e2e
```

This executes the E2E tests against the already prepared local test database.

Make sure the dedicated PostgreSQL test container is running and the E2E fixtures are available.

### When to run the local setup again

Run `npm run test:e2e:local` again when:

- Setting up a fresh clone.
- The local E2E database is missing or unavailable.
- Database migrations or E2E fixtures have changed.

### Database isolation and safety

E2E tests use a dedicated local PostgreSQL database.

They must never connect to the normal development database or a production database. The E2E setup must not reset, delete, or modify existing development or production data.

No Neon or Render configuration is required for local E2E testing.

## Run tests

```powershell
# Unit tests
npm run test

# End-to-end tests (requires an already prepared E2E database)
npm run test:e2e

# Test coverage
npm run test:cov
```

For first-time E2E setup, use `npm run test:e2e:local` as described in the Local Development & E2E Testing section.

## Related repositories

- [Frontend](https://github.com/Fehmi-Yildirim/matchit-frontend)
- [Project documentation](https://github.com/Fehmi-Yildirim/matchit-docs)
