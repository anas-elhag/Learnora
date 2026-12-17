# Learnora — AI-Powered Document Learning Platform

Learnora is a full-stack **MERN** learning platform powered by **Google Gemini API** (`@google/genai`) that transforms uploaded documents into interactive study materials using RAG-based workflows: **Flashcards**, **Quizzes**, **Summaries**, and **Context-Aware Chat**.

## Tech Stack

- **Frontend:** React, Vite (`rolldown-vite`), Tailwind CSS
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT Authentication
- **AI Integration:** Google Gemini API via `@google/genai`
- **Testing:** Jest, Supertest

## Production Build Summary

Verified via `npm run build` inside `frontend/ai-learning`:

- **Build Tool:** `rolldown-vite v7.2.5`
- **Modules Transformed:** `421`
- **Build Time:** `391ms`
- **Main JS Bundle:** `279.19 kB` (`91.18 kB` gzip)
- **Main CSS Bundle:** `34.79 kB` (`7.01 kB` gzip)
- **Code Splitting:** Separate chunks per route (largest: `DocumentDetailPage` at `17.33 kB` / `4.43 kB` gzip)

## Performance & Testing

| Test                         | Tool                                    | Result                                        | Notes                                                               |
| ---------------------------- | --------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------- | ------ |
| Frontend Load (`/login`)     | Lighthouse 13.6.0 (`preview` / Desktop) | Performance: **100**, Best Practices: **100** | FCP: 0.2s, LCP: 0.2s, TBT: 0ms, CLS: 0, SI: 0.4s                    |
| Frontend Load (`/dashboard`) | Lighthouse 13.6.0 (`preview` / Desktop) | Performance: **98**, Best Practices: **100**  | FCP: 0.2s, LCP: 1.0s, TBT: 0ms, CLS: 0, SI: 0.8s (26 passed audits) |
| API Response                 | Browser Network Tab (cache disabled)    | **914 ms** (`GET /dashboard`)                 | `200 OK`, `1.1 kB` (`Finish: 1.32 s`)                               | routes |
| Backend Tests                | Jest (`npm test`)                       | **12/12 passed**                              | 3/3 test suites passed in `6.201 s`                                 |

![Login Lighthouse Report](docs/lighthouse.png)
![Dashboard Lighthouse Report](docs/lighthouse-dashboard.png)

#### Login Page (`localhost:4173/login`)

![Login Lighthouse Report](docs/lighthouse.png)

#### Dashboard Page (`localhost:4173/dashboard`)

![Dashboard Lighthouse Report](docs/lighthouse-dashboard.png)

## Getting Started

1. **Backend:**

   ```bash
   cd backend
   npm install
   npm run dev
   ```

   Make sure `backend/.env` includes `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, and `ALLOWED_ORIGINS` (e.g., `http://localhost:5173,http://localhost:4173`).

2. **Frontend:**
   ```bash
   cd frontend/ai-learning
   npm install
   npm run dev
   ```
