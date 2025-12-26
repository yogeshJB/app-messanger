# Messenger App

A full-featured, real-time chat application built with modern web technologies, designed to provide a seamless communication experience similar to Slack or Discord.

## 🚀 Features

### Core Messaging
*   **Real-time Communication**: Instant messaging powered by Socket.io.
*   **Channel Support**: Public and private channels for group discussions.
*   **Direct Messages (DM)**: Private one-on-one conversations.
*   **Message Status**: Real-time indicators for **Sent**, **Delivered**, and **Read** status.
*   **Persistent Unread Counts**: Unread message badges that persist even after page reloads.

### Rich Media & Interactivity
*   **File Uploads**: Drag-and-drop support for Images, Videos, and Audio files with in-chat previews.
*   **Emoji Support**: Integrated Emoji Picker for expressive messaging.
*   **Typing Indicators**: Real-time "User is typing..." notifications.
*   **Date Navigation**: Jump to "Last Week", "Last Month", or specific dates to browse history.

### User Experience
*   **Authentication**: Secure Login and Registration system with JWT.
*   **User Presence**: Online/Offline status indicators.
*   **Profile Previews**: View user details in a dedicated sidebar.
*   **Responsive Design**: Built with TailwindCSS for a modern, fluid interface.

## 🛠️ Tech Stack

### Frontend Architecture
*   **React 18**: The core library for building the user interface, utilizing Hooks and Functional Components for state management.
*   **TypeScript**: Ensures type safety and code quality across the entire application.
*   **Vite**: Next-generation build tool for lightning-fast development server and optimized production builds.

### UI & UX
*   **TailwindCSS**: Utility-first CSS framework for rapid, responsive, and customizable design.
*   **Framer Motion**: Production-ready animation library for React to create smooth transitions and interactive elements.
*   **Lucide React**: Clean and consistent icon library.
*   **Emoji Picker React**: Feature-rich emoji picker component.

### Backend Infrastructure
*   **Node.js & Express**: Robust server-side runtime and web framework for handling API requests and business logic.
*   **Socket.io**: Enables bidirectional, real-time, event-based communication between the browser and server (messaging, typing, status).
*   **MongoDB & Mongoose**: NoSQL database for flexible data storage with Mongoose ODM for schema modeling.

### Core Services
*   **JWT (JSON Web Tokens)**: Secure stateless authentication mechanism for user sessions.
*   **Multer**: Middleware for handling `multipart/form-data` to support file uploads (images, audio, video).
*   **Date-fns**: Modern date utility library for parsing and formatting timestamps.

## 📦 Installation & Setup

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    cd app-messanger
    ```

2.  **Install Dependencies**
    *   **Root (Frontend)**:
        ```bash
        npm install
        ```
    *   **Server (Backend)**:
        ```bash
        cd server
        npm install
        ```

3.  **Configuration**
    *   Ensure MongoDB is running locally on port `27017` (or update `MONGO_URI` in `server/index.ts`).
    *   The server runs on port `3001`.

4.  **Run the Application**
    *   **Start Backend**:
        ```bash
        cd server
        npx ts-node-dev index.ts
        ```
    *   **Start Frontend**:
        ```bash
        npm run dev
        ```

5.  **Access the App**
    *   Open `http://localhost:5173` in your browser.

## 🤝 Contributing

Feel free to fork this project and submit pull requests.
