# EduCoin: backend

The server for EduCoin, a system for learning centers. A center has branches,
staff and students, and is managed by its creator. This repository is the
NestJS API. Right now it covers centers and creator sign-up with email
verification.

## Tech stack

| Part | Used |
|---|---|
| Framework | [NestJS 12](https://docs.nestjs.com) (TypeScript, ES modules) |
| Database | PostgreSQL through [Prisma 7](https://www.prisma.io/docs) with the `pg` driver adapter |
| Cache / OTP store | [Redis](https://redis.io/docs/) through [ioredis](https://github.com/redis/ioredis) |
| Email | [@nestjs-modules/mailer](https://nest-modules.github.io/mailer/) (Nodemailer over Gmail SMTP, Handlebars templates) |
| Validation | class-validator + class-transformer (global `ValidationPipe`, `whitelist: true`) |
| Passwords | argon2 |
| API docs | Swagger at `/swagger` |

## Project structure

```
prisma/
  schema.prisma          database models: Center, Creator, Branch, User
  migrations/            SQL migrations
prisma7.config.ts        Prisma config (schema path, DATABASE_URL)
src/
  main.ts                bootstrap: validation pipe, Swagger
  app.module.ts          root module
  core/database/         PrismaService / PrismaModule (global)
  common/
    config/swagger.ts    Swagger document settings
    email/               EmailService: sends the OTP email
    redis/               RedisService / RedisModule (global): get/set with TTL, del
  modules/
    auth/                POST /auth/send-otp
    centers/             GET, POST /centers
    creators/            POST /creators
  templates/index.hbs    OTP email template
```

## Running it locally

You need Node.js 22+ (developed on 24), PostgreSQL and Redis.

```bash
npm install
cp .env.example .env        # then fill in the values, see below
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npm run start:dev
```

Then open http://localhost:3000/swagger.

**Environment variables:** [.env.example](.env.example) lists them all:

- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: e.g. `redis://localhost:6379`
- `JWT_SECRET`: a long random string
- `MAIL_USER`, `MAIL_PASS`: a Gmail address and a Google
  [App Password](https://support.google.com/accounts/answer/185833) for it,
  which is not your normal account password
- `PORT`: optional, defaults to 3000

The generated Prisma client (`src/generated/prisma`) is not committed, so
`prisma generate` is required after cloning.

**Redis on Windows:** Redis has no official Windows build. One option is
Redis inside WSL (`sudo apt install redis-server`). Another is Docker
(`docker run -d -p 6379:6379 redis`). Both are reachable on `localhost:6379`.

## API

| Method | Path | Body | What it does |
|---|---|---|---|
| POST | `/auth/send-otp` | `{ email }` | Creates a 6-digit code and stores it in Redis under `otp:<email>` for 2 minutes. Then it emails the code. |
| POST | `/creators` | `{ fullname, phone, email, password, center_id, otp }` | Checks the OTP and rejects an email or phone that is already used (409). It hashes the password with argon2, creates the creator and deletes the used code. |
| GET | `/centers` | | Lists all centers. |
| POST | `/centers` | `{ name }` | Creates a center (409 if the name is already taken). |

**Sign-up flow:** call `send-otp` with an email. Take the code from the inbox
and send it as `otp` to `POST /creators` within 2 minutes. A wrong or expired
code returns 400.

## Status

**Built**
- Database schema and first migration (centers, creators, branches, users,
  with roles and statuses)
- Centers: list and create
- Email OTP with expiry in Redis
- Creator sign-up that checks the OTP and hashes the password

**Planned**
- Login with JWT. The package is installed and `JWT_SECRET` is reserved.
- Guards based on roles (`superadmin`, `admin`, `teacher`, `student`,
  `creator`)
- Branches and users modules. The tables already exist in the schema.
- Tests
