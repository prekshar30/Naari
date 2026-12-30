# NAARI TARA Python Agent Backend

Clean FastAPI service enabling **TARA** to operate as a tool-calling health companion and agent using approved application functions, server-side AI API keys, and optional Supabase persistence.

## Security Boundaries
- API keys (`GEMINI_API_KEY`, `OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) live **only** in `backend/.env` and are never exposed to Vite / React.
- TARA can only invoke functions explicitly registered in `app/tools.py` (`ApprovedToolRegistry`). Unregistered or disallowed function names are rejected.
- Sensitive actions (such as booking clinical consultations) require explicit user Yes/No confirmation via `/api/tara/confirm-action`.

## Running Locally
```bash
cd backend
python -m uvicorn app.main:app --reload --port 8000
```

## Running Tests
```bash
cd backend
python -m unittest discover -s tests -v
```
