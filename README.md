# MatchIT Backend

\<p align="center">   \<a href="[https://nestjs.com/](https://nestjs.com/)" target="\_blank">     \<img src="[https://nestjs.com/img/logo-small.svg](https://nestjs.com/img/logo-small.svg)" width="120" alt="Nest Logo" />   \</a> \</p>

\<p align="center">   A progressive \<a href="[https://nodejs.org](https://nodejs.org)" target="\_blank">Node.js\</a> framework for building efficient and scalable server-side applications. \</p>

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

| Variable               | Default | Description                                    |
| ---------------------- | ------: | ---------------------------------------------- |
| `AUTH_LOGIN_TTL_MS`    | `60000` | Login rate-limit window in milliseconds        |
| `AUTH_LOGIN_LIMIT`     |     `5` | Maximum login requests per window              |
| `AUTH_REGISTER_TTL_MS` | `60000` | Registration rate-limit window in milliseconds |
| `AUTH_REGISTER_LIMIT`  |     `3` | Maximum registration requests per window       |

All four values must be positive safe integers. The default rate-limit window is 60 seconds.

### Reverse Proxy and Client IP Security

Rate limiting relies on the client IP address reported by the HTTP server. The application must not blindly trust client-supplied `X-Forwarded-For` headers.

If the API runs behind a reverse proxy or load balancer, ensure that:

- The proxy removes or overwrites untrusted incoming forwarding headers.
- The application trusts forwarding information only from explicitly trusted proxy infrastructure.
- The application cannot be reached directly by clients who could bypass the trusted proxy.
- Proxy trust settings match the actual deployment topology.

Do not enable broad proxy trust without verifying the deployment configuration. Incorrect proxy trust can allow clients to spoof their IP address and bypass IP-based rate limits.

## Run tests

```powershell
# Unit tests
npm run test

# End-to-end tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Related repositories

- [Frontend](https://github.com/Fehmi-Yildirim/matchit-frontend)
- [Project documentation](https://github.com/Fehmi-Yildirim/matchit-docs)
