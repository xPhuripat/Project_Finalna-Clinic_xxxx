# Clinic System

Run with Docker:

```bash
docker compose up --build -d
```

URLs:

- Frontend: http://localhost:3000
- Login: http://localhost:3000/login.html
- API: http://localhost:5000
- phpMyAdmin: http://localhost:8080

Run backend locally:

```bash
cd backend
npm install
npx nodemon server.js
```

Project structure:

- `backend/` Node.js API
- `frontend/` static HTML, CSS, JS
- `database/` MySQL schema and seed data
