# Task Manager App

This project is a full-stack Task Manager built for the intern assignment. It includes:

- `frontend/` for the user interface using HTML, CSS, and JavaScript
- `backend/` for the REST API using Spring Boot, Maven, MySQL, and JWT authentication

## Features

- Register and login flow
- Create, update, delete, and list tasks
- Three task stages: `TODO`, `IN_PROGRESS`, and `DONE`
- Responsive task board UI
- Loading and error states on the frontend
- User-specific task access using JWT authentication

## Project Structure

```text
task-manager-app/
  frontend/
  backend/
```

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Java 17, Spring Boot, Spring Security, Maven, MySQL, JPA
- Auth: JWT

## Backend Setup

### 1. Create MySQL database

The application can auto-create the database if MySQL is running and the configured user has permission.

Default values:

- Database name: `task_manager_db`
- Username: `root`
- Password: `root`

### 2. Configure environment variables

You can use the defaults or set:

```bash
DB_URL=jdbc:mysql://localhost:3306/task_manager_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
DB_USERNAME=root
DB_PASSWORD=root
JWT_SECRET=your-super-secret-key-with-at-least-32-characters
PORT=8080
FRONTEND_URL=http://localhost:5500,https://your-frontend-site.netlify.app
```

### 3. Run backend

```bash
cd backend
mvn spring-boot:run
```

The backend will run at `http://localhost:8080`.

## Frontend Setup

You can run the frontend using any static server. A simple option is VS Code Live Server.

### 1. Update API URL if needed

In `frontend/script.js`:

```js
const API_BASE_URL = "http://localhost:8080/api";
```

### 2. Run frontend

Open `frontend/index.html` with a static server such as:

- VS Code Live Server
- `npx serve frontend`
- Netlify local preview

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### Tasks

- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/{id}`
- `DELETE /api/tasks/{id}`

All task endpoints require:

```text
Authorization: Bearer <jwt-token>
```

## Assumptions

- One user manages only their own tasks
- Tasks require a title and stage, while description is optional
- The assignment prioritizes completeness and clarity over advanced features like drag-and-drop

## Tradeoffs

- Plain JavaScript was chosen to keep the frontend lightweight and quick to review
- JWT auth was added to make the backend complete because AI assistance was used
- MySQL is used as requested, but for a faster demo environment H2 or PostgreSQL would reduce setup friction

## Technical Decisions

- Separate frontend and backend folders for clear deployment
- Stateless backend auth using JWT
- JPA entities mapped directly to a small relational schema
- Responsive three-column layout that collapses cleanly on mobile

## Deployment

### Recommended deployment path

For this project, the simplest submission-friendly setup is:

- Frontend: Cloudflare Pages
- Backend: Render Web Service
- Database: MySQL provider of your choice

### Frontend deployment on Cloudflare Pages

1. Push the project to GitHub.
2. Go to Cloudflare Pages and create a project with Git integration.
3. Select the repository.
4. Set the project root directory to `frontend`.
5. Build command: leave empty
6. Build output directory: `.`
7. After deployment, update `frontend/script.js` so `API_BASE_URL` points to your live backend URL.

### Backend deployment on Render

1. Create a new Web Service on Render.
2. Connect the same GitHub repository.
3. Set Root Directory to `backend`.
4. Build Command:

```bash
mvn clean package
```

5. Start Command:

```bash
java -jar target/task-manager-backend-0.0.1-SNAPSHOT.jar
```

6. Set these environment variables:

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET`
- `PORT`
- `FRONTEND_URL`

`FRONTEND_URL` can contain one or more comma-separated frontend origins.

### MySQL hosting note

Free MySQL plans change often between providers. If you want a live backend, choose a provider whose current free or trial limits work for you and copy its connection details into Render environment variables.

If you only need to satisfy the mandatory part of the assignment, deploy the frontend and keep the backend runnable locally with MySQL.

## Submission Checklist

- Push code to GitHub
- Add screenshots if you want
- Include this README
- Add your frontend live link
- Add backend live link if deployed

## Future Improvements

- Task filtering and search
- Drag-and-drop task movement
- Password reset flow
- Better token refresh and logout invalidation
