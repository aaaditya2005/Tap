# ⚡ Tap - Realtime Chat Application

**Tap** is a modern, full-stack real-time chat application built with the MERN stack and Socket.io. It features user authentication, instant messaging, online user status tracking, image attachment sharing, and profile updates.

---

## 🎯 Purpose & Learning Goal

This is a **student project** created to learn and master **Socket.io** and real-time WebSockets communication. The main objective was to understand full-duplex socket events and state synchronization so that real-time features can be built in future projects.

> 📚 **Special Thanks & Shoutout**: Huge thanks to **[Piyush Garg](https://youtu.be/UUddpbgPEJM?si=rq0KoGk0eMY0VZsl)** on YouTube, who taught how to use Socket.io from scratch. Based on that learning and concepts, this entire web application was built from scratch!

---

## 🛠️ Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, DaisyUI, Zustand (State Management), Lucide Icons, Socket.io-client
- **Backend**: Node.js, Express.js, Socket.io, MongoDB, Mongoose, JSON Web Tokens (JWT), Cloudinary (Image Uploads)

---

## 🚀 Environment Setup & Local Installation

### 1. Prerequisites
- Node.js installed on your machine
- MongoDB Atlas database (or local MongoDB instance)
- Cloudinary account for storing profile images and attachments

### 2. Environment Variables (`.env`)
Create a `.env` file inside the `backend` directory based on `backend/.env.example`:

```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

## 🔮 In future continously more features will be added 

*Built with ❤️ for learning Socket.io and full-stack development.*
