# Bookly AI

A working WhatsApp-style AI booking assistant created by **Sello Mabua**.

![Bookly AI interface](docs/preview.png)

## What it demonstrates

- Natural-language booking conversations
- Availability-aware AI responses
- Booking slot detection and confirmation
- WhatsApp webhook verification and message intake
- Reliable demo fallback when the AI service is unavailable
- Responsive, accessible React interface

## Run locally

From this folder:

```bash
npm install
npm run dev
```

- App: `http://127.0.0.1:4311`
- API: `http://127.0.0.1:4312`

The server reads `OPENAI_API_KEY` from the environment or `.env.local`. If no key is available, the full interface still works in demo mode.

## Test

```bash
npm test
npm run build
```

## Main API routes

- `GET /api/health`
- `POST /api/respond`
- `GET /webhooks/whatsapp`
- `POST /webhooks/whatsapp`

## Portfolio story

**Problem:** Small service businesses lose bookings when WhatsApp enquiries are answered late.

**Solution:** Bookly AI responds instantly, offers only valid times, captures the customer’s choice and prepares the booking for confirmation.

**Systems skills:** workflow design, API integration, conversational AI, validation, fallback handling and responsive front-end development.
