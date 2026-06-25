# Gastronome Dashboard - Dish Management Dashboard

A high-performance full-stack web application designed for real-time dish directory management and publishing status controls. Built with a premium, responsive dark-themed glassmorphism interface.

## Technology Stack

- **Frontend**: React (Vite), Socket.io-client, Lucide React (Icons), Vanilla CSS (Custom styling system)
- **Backend**: Node.js, Express, Socket.io (WebSocket server)
- **Database & ORM**: SQLite (File-based database), Prisma ORM
- **Process Orchestration**: Concurrently (Runs backend and frontend simultaneously)

---

## Setup & Running Locally

### Prerequisites

- **Node.js** v18+ (Tested on `v24.6.0`)
- **NPM** v9+ (Tested on `11.6.4`)

### Steps to Run

1. **Extract and Navigate to Project Root**:
   ```bash
   cd "Euphotic Assessment"
   ```

2. **Install All Dependencies**:
   This command installs the root runner dependencies, backend node modules, and frontend react dependencies (using peer dependency flags automatically):
   ```bash
   npm run install:all
   ```

3. **Initialize and Seed Database**:
   Generates the SQLite database file (`dev.db`), compiles the Prisma client, and seeds the database with initial gourmet dishes:
   ```bash
   npm run db:setup
   ```

4. **Start Development Servers**:
   Runs the Node/Express backend on port `5000` and the Vite/React frontend on port `5173` concurrently:
   ```bash
   npm run dev
   ```

5. **Access the Dashboard**:
   Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Submission Video Outlines

### 1. One-Minute Demo Video Outline (Dashboard in Action)

*Goal: Show a sleek, working product and prove real-time socket communication.*

* **0:00 - 0:10 | Introduction & UI overview**: Show the Gastronome Dashboard, pointing out the glassmorphism theme, responsiveness, and connection status badge ("Real-Time Sync Active").
* **0:10 - 0:25 | Search & Filter**: Demonstrate searching for "pesto" or filtering by "Published" and "Drafts" to show smooth animations and zero-lag user experience.
* **0:25 - 0:40 | Interactive Status Toggle**: Click a status toggle on one of the cards (e.g., "Hyderabadi Chicken Biryani"). Show the badge transition and the success toast notification.
* **0:40 - 1:00 | Real-Time Sync Showcase**: Arrange the browser window side-by-side with a terminal. Run a curl command:
  ```bash
  curl -X PATCH http://localhost:5000/api/dishes/<ID>/toggle
  ```
  Highlight that the status badge changes and a toast appears on the dashboard **without any page reload or manual refresh**.

---

### 2. One-Minute Code Explanation Video Outline (Technical Walkthrough)

*Goal: Walk through the architectural logic and database connectivity.*

* **0:00 - 0:15 | Project Structure & DB**: Show the workspace directory. Explain why **SQLite + Prisma** was selected for easy portability. Briefly display `schema.prisma` with `dishId`, `dishName`, `imageUrl`, and `isPublished`.
* **0:15 - 0:35 | Backend API & WebSockets**: Open `backend/server.js`. Point to:
  - `GET /api/dishes` (retrieving list).
  - `PATCH /api/dishes/:dishId/toggle` (updating database and immediately invoking `io.emit('dish-updated', updatedDish)`).
* **0:35 - 1:00 | Frontend Socket Hook & UI**: Open `frontend/src/App.jsx`. Show the `useEffect` initializing `socket = io(...)` and the `socket.on('dish-updated')` listener. Explain how this updates React state, triggers optimistic rendering, and renders custom toast notifications.
