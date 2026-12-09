# Library Frontend — Week 6 Assignment

A **React** + **Vite** website for a small library. It talks to the
[Week 6 library backend](https://github.com/buhalis34/language-of-computation-week6-assignment-backend)
(FastAPI + PostgreSQL) and uses its real data — 10,000 books from the goodbooks-10k dataset.

## Features

| Page        | What you can do                                                                              |
|-------------|----------------------------------------------------------------------------------------------|
| **Books**   | Browse all books, search by title or author, sort, filter by available / checked out, page through results |
| **Members** | See all members, add a new member, edit a member's name and email                            |
| **Loans**   | Check out a book to a member, return a book, see active loans (and optionally past loans), spot overdue loans |

## Project structure

```
week6-assignment-frontend/
├── index.html
├── public/
│   └── favicon.svg
├── src/
│   ├── main.jsx            # Starts React
│   ├── App.jsx             # Header and tabs (Books / Members / Loans)
│   ├── api.js              # Every request to the backend goes through here
│   ├── index.css           # All styles
│   └── pages/
│       ├── BooksPage.jsx
│       ├── MembersPage.jsx
│       └── LoansPage.jsx
├── package.json
└── vite.config.js
```

## Requirements

- [Node.js](https://nodejs.org/) version 22.12 or newer (the current LTS installer is fine). Check with `node -v`.
- The backend running at **http://localhost:8000**. Follow the
  [backend README](https://github.com/buhalis34/language-of-computation-week6-assignment-backend#setup-and-run)
  to start it (Docker database, import the books, then `uvicorn`).

## Run the frontend

Open a terminal in this folder: **Terminal** on Mac, **PowerShell** on Windows.
The commands are the same on both.

### 1. Install the packages (first time only)

```bash
npm install
```

### 2. Start the development server

```bash
npm run dev
```

### 3. Open the website

Go to **http://localhost:5173** in your browser.

Press `Ctrl + C` in the terminal to stop the server.

> **Mac:** if you get `command not found: npm`, Node.js is not installed. Install it from
> [nodejs.org](https://nodejs.org/) or with Homebrew: `brew install node`.
>
> **Windows:** if PowerShell says *running scripts is disabled* when you run `npm`, run
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or use **Command Prompt** instead.
> If `npm` is not found right after installing Node.js, close and reopen the terminal.

## Running both parts together

You need two terminals open at the same time:

1. **Backend** (in the `week6-assignment-backend` folder): start the database with `docker compose up -d`,
   activate the virtual environment, then run `uvicorn app.main:app --reload --port 8000`.
2. **Frontend** (in this folder): `npm run dev`.

Then open http://localhost:5173.

## Using a different backend address

The frontend calls `http://localhost:8000` by default. To use another address, create a file named
`.env.local` in this folder containing:

```
VITE_API_URL=http://localhost:9000
```

and restart `npm run dev`. The backend must also allow the frontend's address (CORS); the backend allows
`http://localhost:5173` already.

## Other commands

| Command           | What it does                                       |
|-------------------|----------------------------------------------------|
| `npm run build`   | Builds an optimized version into the `dist` folder |
| `npm run preview` | Serves the built `dist` folder to check it         |
| `npm run lint`    | Checks the code for common mistakes                |

## Troubleshooting

- **"Cannot reach the backend at http://localhost:8000"** — the backend is not running. Start it (see above)
  and refresh the page.
- **No books show up** — the books have not been imported yet. In the backend folder run
  `python -m scripts.import_books`.
- **Port 5173 is already in use** — Vite will pick the next free port (for example 5174). Either stop the
  other program, or allow the new address in the backend with `FRONTEND_ORIGINS` (see the backend README).

## Git branches

Each part of the assignment was built on its own branch and then merged into `main`:

- `feature/books` — books page
- `feature/members` — members page
- `feature/loans` — loans page
