# TaskFlow

A lightweight, full-stack Kanban task manager built for my intern assignment. 

### Links
- **Frontend Live:** [Link pending deployment]
- **Backend Live:** [Link pending deployment]

## What's under the hood?
- **Frontend:** React 18 + Vite, React Router, plain CSS.
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT authentication.

## Features
- **Auth Flow:** Simple JWT-based login and registration.
- **Kanban Board:** 3 stages (Todo, In Progress, Done). Move tasks around easily.
- **UI/UX:** Custom light/warm theme, optimistic UI updates, toast notifications, and fully responsive.

## Design Decisions & Tradeoffs
- **Why Vanilla CSS?** Wanted full control over the design system without bloating the project with utility classes. Built a custom theme using CSS variables for a clean, natural look.
- **JWT in LocalStorage:** It's not the most secure for enterprise apps (prone to XSS), but it keeps things simple for this assignment without dealing with complex cross-domain cookie configurations.
- **No Drag-and-Drop:** Opted for simple arrow buttons to move tasks between stages. It's more accessible, works flawlessly on mobile, and keeps the codebase lean.
- **Vite 5:** Used an older Vite version to ensure compatibility with Node 22.11 environments.

## Running Locally

### Backend
```bash
cd server
npm install
# Add .env with MONGO_URI, JWT_SECRET, JWT_EXPIRE, PORT
npm run dev
```

### Frontend
```bash
cd client
npm install
# Add .env with VITE_API_URL
npm run dev
```
