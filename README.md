# n8n Agent Chat Workflow — Contract Review App

A web-based AI contract review prototype built for the AI PM Certification course, powered by an n8n webhook backend.

## What it does

Users upload a PDF contract and chat with an AI assistant that answers questions about it. Each message — along with the contract file — is sent to an n8n webhook, which processes the request and returns a response displayed in the chat UI.

## Tech stack

- Plain HTML, CSS, and vanilla JavaScript — no frameworks, no build tools, no npm
- Runs by opening `index.html` in a browser (or via any static file server)
- Backend: n8n webhook at `https://cfalcon.app.n8n.cloud/webhook/fa08121f-ebc7-4b37-9228-1a2b541ec359`

## File structure

```
├── index.html   — App shell, layout, and markup
├── style.css    — All styling (Inter font, two-column layout, chat UI)
├── app.js       — File upload, chat logic, webhook integration
├── CLAUDE.md    — Instructions for Claude Code when working in this repo
└── README.md    — This file
```

## How to run

Open `index.html` directly in a browser, or serve locally:

```bash
python3 -m http.server 3000
```

Then visit `http://localhost:3000`.

## How it works

1. User uploads a PDF — displayed in the left panel via an iframe
2. User types a question in the right chat panel
3. On send, the app POSTs both the file and message as `multipart/form-data` to the n8n webhook
4. The webhook response is parsed and displayed as the assistant reply

## Layout

| Left panel | Right panel |
|---|---|
| PDF viewer (scrollable) | AI chat (scrollable) |
| Upload button in header | Status indicator in header |
