# Islamic Wall — Admin Control Panel

Kaaba Obsidian & Gold Glass web dashboard for managing the Go-zero + PostgreSQL database (`../backend`).

## Run Locally

1. Start PostgreSQL and the Go-zero API in `../backend`:
   ```zsh
   cd ../backend
   make db-up
   make dev
   ```
2. Start the Admin Panel:
   ```zsh
   cd ../panel
   npm run dev
   ```
3. Open `http://127.0.0.1:5173`.
