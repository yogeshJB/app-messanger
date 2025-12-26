# How to Run the Application

This project consists of a client (frontend) and a server (backend). You need to run both for the application to work correctly.

## Prerequisites
- Node.js installed
- MongoDB installed and running (or a valid `MONGO_URI` in `server/.env`)

## 1. Start the Server
The server runs on port 3001 and handles API requests and WebSocket connections.

Open a terminal and run:
```bash
cd server
npm install # if not already installed
npm run dev
```
You should see:
```
Server running on http://localhost:3001
Connected to MongoDB
```

## 2. Start the Client
The client runs on port 5173 (by default) and serves the UI.

Open a **new** terminal window and run:
```bash
# assuming you are in the root directory
npm install # if not already installed
npm run dev
```

Open your browser and navigate to `http://localhost:5173`.

## 3. Configuration
- **Server Port**: 3001 (can be changed in server code/env)
- **Client API URL**: Configured in `src/api.ts` to connect to `http://<hostname>:3001`.
