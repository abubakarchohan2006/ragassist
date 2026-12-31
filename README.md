# RAGAssist — AI Knowledge Assistant

Upload PDF documents and ask questions about them. RAGAssist uses retrieval-augmented generation (RAG): it finds the most relevant passages in your documents and asks Gemini to answer from them.

![Chat with a document](docs/screenshots/chat.png)

## Features

- Register, log in and log out, with JWT access and refresh tokens in HttpOnly cookies
- Argon2 password hashing
- PDF upload (up to 10 MB), text extraction, chunking and embedding
- Semantic search with pgvector, limited to the logged-in user’s documents
- Answers returned with their source passages and similarity scores
- Saved conversation history
- One-command setup with Docker Compose

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, Tailwind CSS 4 |
| Backend | FastAPI, SQLAlchemy, Alembic |
| Database | PostgreSQL 17 with pgvector |
| AI | Gemini (`gemini-3.8-flash`), `gemini-embedding-001`, LangChain |
| Deployment | Docker Compose |

## Architecture

```mermaid
flowchart LR
    B[Browser] -->|port 3000| F[Next.js frontend]
    B -->|REST and cookies, port 8000| A[FastAPI backend]
    A --> D[(PostgreSQL and pgvector)]
    A --> U[/Uploads volume/]
    A -->|embeddings and answers| G[Gemini API]
```

**Upload:** PDF → text extraction (PyMuPDF) → 500-character chunks with 100 overlap → 768-dimension embeddings → PostgreSQL.

**Question:** question embedding → cosine similarity search (top 5, minimum 0.7) → Gemini answers from those passages. If nothing matches, the app says so without calling the chat model.

## Getting started

You need Docker with Compose and a Google Gemini API key.

```bash
git clone https://github.com/abubakarchohan2006/ragassist.git
cd ragassist
cp .env.example .env    # then fill in the values
docker compose up --build
```

Open http://localhost:3000. Interactive API docs are at http://localhost:8000/docs.

To stop, run `docker compose down`. Data is kept in Docker volumes; adding `-v` deletes it.

## Environment variables

| Variable | Purpose |
|---|---|
| `POSTGRES_PASSWORD` | Database password (letters and numbers) |
| `SECRET` | Key for signing JWTs (`openssl rand -hex 32`) |
| `ALGORITHM` | JWT algorithm, default `HS256` |
| `GOOGLE_API_KEY` | Gemini API key |
| `GEMINI_MODEL` | Chat model name |

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/user/register` | Create an account |
| POST | `/user/login` | Log in and set cookies |
| GET | `/user/current-user` | Get the logged-in user |
| POST | `/user/refresh` | Issue a new access token |
| POST | `/user/logout` | Log out |
| POST | `/conversation/` | Create a conversation |
| GET | `/conversation/` | List conversations |
| GET | `/conversation/{id}/messages` | Get messages |
| DELETE | `/conversation/{id}` | Delete a conversation |
| GET | `/file/` | List documents |
| POST | `/file/upload` | Upload and process a PDF |
| POST | `/embeddings/documents/{id}` | Create missing embeddings |
| POST | `/embeddings/search` | Semantic search |
| POST | `/llm/chat` | Ask a question |

## Screenshots

| Home | Dashboard |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Register | Login |
|---|---|
| ![Register](docs/screenshots/register.png) | ![Login](docs/screenshots/login.png) |

## Technical decisions

- **pgvector instead of a separate vector database:** users, chats and embeddings live in one database.
- **HttpOnly cookies:** page scripts cannot read the tokens. Refresh tokens are stored only as hashes.
- **Alembic migrations:** applied automatically when the backend container starts.

## Tests

The `tests/` folder covers registration, login, token refresh and logout using pytest. It needs a separate PostgreSQL test database.

## Current limitations

- Only text-based PDFs are supported (no OCR).
- Sources are not saved with the chat history.
- Cookie and CORS settings are for local use; a public deployment needs HTTPS and secure cookies.
