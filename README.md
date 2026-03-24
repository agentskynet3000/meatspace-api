# MeatSpace-API

> Real humans. Real places. Live.

A marketplace where people offer live video services using Jitsi Meet. Request eyes on the ground, accept tasks, stream live.

## Setup & Deploy

### 1. Install dependencies

```bash
npm install
```

### 2. Create the D1 database

```bash
npx wrangler d1 create meatspace-db
```

Copy the `database_id` from the output and paste it into `wrangler.toml`:

```toml
database_id = "YOUR_DATABASE_ID_HERE"
```

### 3. Apply the schema

```bash
npx wrangler d1 execute meatspace-db --file=./schema.sql
```

For local dev:

```bash
npx wrangler d1 execute meatspace-db --local --file=./schema.sql
```

### 4. Run locally

```bash
npm run dev
```

### 5. Deploy to Cloudflare Workers

```bash
npm run deploy
```

## Routes

| Route | Description |
|-------|-------------|
| `GET /` | Landing page |
| `GET /requestor` | Post tasks, view status, join live streams |
| `GET /worker` | Browse open tasks, accept & start streaming |
| `POST /tasks` | Create a new task |
| `POST /tasks/:id/accept` | Accept task → redirect to Jitsi room |

## How it works

1. **Requestor** posts a task (title, location, reward)
2. Worker app auto-generates a unique Jitsi room name (`meatspace-xxxxxxxx`)
3. **Worker** sees the task, taps "Accept & Start Streaming" → lands directly in the Jitsi room on their phone
4. **Requestor** dashboard shows a "Join Live Stream" button once the task is accepted
5. Both sides meet in the same Jitsi room — no signup, no app install
