# App Deployment and Usage Guide

## Firebase Setup
- Add the authorized domain under **Authentication** in the Firebase console before deploying the app.

## App Overview
The app consists of:
- **Frontend:** React + Vite with React Flow
- **Authentication:** Firebase
- **Backend:** Express.js
- **Database:** PostgreSQL

## Development Instructions
1. Navigate to `/simulator`.
2. Split the terminal into two (one for backend, one for frontend).
3. For backend:
   - Go to `/backend`.
   - Create a `.env` file with your database credentials.
   - Run: `npm reset-database`.
4. For frontend:
   - Go to `/frontend`.
   - Create a `.env` file with Firebase credentials.
   - Run: `yarn install`.
5. Return to `/simulator` in both terminals:
   - Run: `make backend` in one.
   - Run: `make frontend` in the other.

## App Instructions
Note: Before using the app you must wake up the servers from Render by visiting
the [backend](https://flowsim-backend.onrender.com) and 
[frontend](https://flowsim-frontend.onrender.com) URLs.

After activating both services, you can use the app normally.

1. Login with Google to access all features.
2. After logging in, create a new project (name/description unrestricted).
3. Inside a project, create **elements** and **processes**. Elements are reused across processes.
4. Go to the **Elements** page to create/edit elements (careful if already in use).
5. Return to your project tab → create a **process** → Flow Editor opens.
6. Flow Editor contains:
   - **Left menu 1:** Add components & use tools.
   - **Left menu 2:** Manage simulation.
   - **Right menu:** Edit components.
7. If setup is correct, start the simulation:
   - Run to completion, or
   - Step-by-step view.
8. Share a **URL** to a simulation/process with others (no login required).

## Component Connection Rules

| Can connect to        | Queue | Transporter | Selector | C/T | Output |
|------------------------|-------|-------------|----------|-----|--------|
| **Generator**          | ✅    | X           | X        | X   | ✅     |
| **Generator Demand**   | X     | ✅          | ✅       | ✅  | X      |
| **Queue**              | X     | ✅          | ✅       | ✅  | X      |
| **Transporter**        | ✅    | X           | X        | X   | ✅     |
| **Selector**           | X     | ✅          | ✅       | ✅  | X      |
| **Consumer/Transformer** | ✅  | X           | X        | X   | ✅     |
