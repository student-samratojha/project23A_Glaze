# Glaze - Learning Management System

A robust Learning Management System built with Node.js, Express, and MongoDB, featuring a macOS-inspired frosted glass UI.

## 🚀 Features

- **Role-Based Access Control**: Separate dashboards for Admins, Instructors, and Students.
- **Authentication**: Secure JWT-based authentication with Access and Refresh tokens (Silent Refresh).
- **Course Management**: Complete CRUD for courses and course content.
- **User Profiles**: Detailed user and instructor profiles with skill and project tracking.
- **Audit Logging**: System-wide tracking of user actions for security.
- **Modern UI**: Clean, bright macOS light-mode theme using Tailwind CSS and glassmorphism.

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: JWT, Bcrypt, Cookie-parser
- **Frontend**: EJS, Tailwind CSS (CDN)

## 🚦 Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Environment Setup**: Create a `.env` file and add `PORT`, `MONGO_URI`, and `JWT_SECRET`.
2. **Environment Setup**: Create a `.env` file and add `PORT`, `MONGO_URI`, `ACCESS_TOKEN_SECRET`, and `REFRESH_TOKEN_SECRET`.
3. **Run the App**:
   ```bash
   npm start
   ```