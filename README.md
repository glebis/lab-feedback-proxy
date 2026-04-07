# lab-feedback-proxy

Tiny public proxy that receives feedback submissions from Claude Code Lab participants and forwards them to a Baserow table. The Baserow API token lives only in the Vercel project env (`BASEROW_TOKEN`) — clients send no secrets.

## Endpoint

```
POST https://lab-feedback-proxy.vercel.app/api/feedback
Content-Type: application/json

{
  "name": "Participant Name",
  "notes": "free text or JSON string"
}
```

Response: `{ "ok": true, "row_id": 123 }`

## Limits

- `name`: ≤ 200 chars
- `notes`: ≤ 20 000 chars
- CORS: open (`*`)

## Env

- `BASEROW_TOKEN` — set in Vercel project settings only.

## Deploy

```
vercel deploy --prod
```
