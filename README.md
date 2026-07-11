# Re-wise - AI Study Assistant

A full-stack MERN application that uses AI to help students study smarter.

## Features

- **PDF Summarizer** - Upload PDFs and get instant AI-powered summaries
- **Quiz Generator** - Generate multiple-choice quizzes from your notes
- **Flashcards** - Create and study flashcard sets from study materials
- **Chat with Notes** - Have conversations with your notes, ask questions about content
- **AI Guru** - Ask any academic question to an AI tutor

## Tech Stack

- **Frontend:** React, React Router, CSS3
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **AI:** OpenAI GPT-3.5 Turbo API
- **Auth:** JWT (JSON Web Tokens)
- **File Upload:** Multer + pdf-parse

## Setup

### Prerequisites

- Node.js (v18+)
- MongoDB (local or Atlas)
- OpenAI API key

### Backend

```bash
cd server
npm install
```

Create `.env` in `server/`:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/rewise
JWT_SECRET=your_secret_here
OPENAI_API_KEY=sk-your-api-key-here
```

```bash
npm run dev
```

### Frontend

```bash
cd client
npm install
npm start
```

The app runs on `http://localhost:3000` (frontend) and `http://localhost:5000` (API).

## Project Structure

```
re-wise/
├── client/                 # React frontend
│   ├── public/
│   └── src/
│       ├── components/     # Reusable UI (Navbar)
│       ├── pages/          # Page components
│       ├── context/        # Auth context
│       └── services/       # API service layer
└── server/                 # Express backend
    ├── config/             # DB config
    ├── controllers/
    ├── middleware/         # Auth middleware
    ├── models/             # Mongoose schemas
    ├── routes/             # API routes
    └── utils/              # AI service (OpenAI)
```
