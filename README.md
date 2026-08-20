# ⚡ Tap - Realtime Chat Application

**Tap** is a modern, full-stack real-time chat application built with the MERN stack and Socket.io. It features user authentication, instant messaging, online user status tracking, image attachment sharing, and profile updates.

---

## 🎯 Purpose & Learning Goal

This is a **student project** created to learn and master **Socket.io** and real-time WebSockets communication. The main objective was to understand full-duplex socket events and state synchronization so that real-time features can be built in future projects.

> 📚 **Tutorial Credit**: This project was primarily built following the tutorial by **[codewithconsistency](https://www.youtube.com/@codewithconsistency)** on YouTube. 

---

## 🎨 Custom Changes & Enhancements

Several customizations were made to enhance the original tutorial project:

- **Brand Identity**: Rebranded the app to **Tap** with custom branding, page title, and a modern SVG logo (`tap-logo.svg`).
- **Dark Orange Color Scheme**: Designed a custom DaisyUI theme with deep blacks (`#0A0A0C`), sleek dark greys (`#141418`), and vibrant orange (`#FF5500`) highlights.
- **Soft Orange Chat Bubbles**: Updated sent message styling to feature a faint orange tint (`bg-primary/20`) with subtle borders, while keeping incoming messages in dark grey.
- **Streamlined UI**: Removed the multi-theme switcher and settings page to deliver a unified, clean, and distraction-free user interface.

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

### 3. Installation & Running

```bash
# Install root, backend, and frontend dependencies
npm run build

# Start the backend server
npm start
```

For development:
```bash
# Terminal 1: Backend
npm run dev --prefix backend

# Terminal 2: Frontend
npm run dev --prefix frontend
```

---

## 🔮 Upcoming Features (Roadmap)

The following features will be added in future updates:

- [ ] 👥 Group Chat & Channels
- [ ] ✍️ Real-time Typing Indicators
- [ ] ✔️ Read Receipts & Message Status
- [ ] 🔍 Message Search & Filtering
- [ ] 🎙️ Voice Messages & Media Sharing

---

*Built with ❤️ for learning Socket.io and full-stack development.*
