# Rivu Social

Social media SPA built with React 19, Vite 7, React Router 7, TanStack Query v5, and Tailwind CSS v4 + DaisyUI.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154?style=flat-square&logo=reactquery&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![DaisyUI](https://img.shields.io/badge/DaisyUI-5-5A0EF8?style=flat-square&logo=daisyui&logoColor=white)

## Architecture

- **API Client (`src/utils/api.js`)**:
  - Uses a shared Axios instance (`api`) pointing to `API_BASE_URL = "https://route-posts.routemisr.com"` (hardcoded in `src/utils/api.js`; update there to target a different backend).
  - `src/utils/apiError.js` normalizes Axios/API error payloads for UI toasts.
- **State & Caching**:
  - **Server state**: `@tanstack/react-query` (`QueryClientProvider` in `src/App.jsx`) handles feed, post details, comments, notifications, discovery, and mutations.
  - **Client state**: `UserContextProvider` (auth session/token) and `ThemeContextProvider` (`src/Context/`).
- **Forms & Validation**: `react-hook-form` + `zod` (`@hookform/resolvers`), notifications via `react-hot-toast`.

## Routes (`src/App.jsx`)

All routes render inside `<Layout />`; non-auth routes are wrapped in `<ProtectedRoute>`:
- `/` — Main feed (`Home`)
- `/discover` — User & post discovery (`DiscoverPage`)
- `/saved` — Bookmarked posts (`SavedPosts`)
- `/notifications` — Activity notifications (`Notifications`)
- `/profile` — Current user profile (`Profile`)
- `/user/:userId` — Other user profile (`UserProfile`)
- `/postdetails/:id` — Single post & comments (`PostDetails`)
- `/login`, `/register` — Public auth pages

## Structure

```text
src/
├── Components/        # Feature folders (Home, PostCard, PostDetails, Comments, CreatePost, Discovery, Notifications, Profile, Saved, Auth, UI, etc.)
├── Context/           # UserContext, ThemeContext
├── styles/            # Custom CSS
├── utils/             # api.js (Axios client), apiError.js, formatTime.js
├── App.jsx            # Router, QueryClient, and context providers
└── main.jsx           # React root mount
```

## Setup & Commands

```bash
npm install
npm run dev      # Vite dev server
npm run build    # Production bundle
npm run lint     # ESLint
```
