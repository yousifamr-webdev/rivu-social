# Rivu Social

Social media web application built with React, Vite, TanStack Query, and Tailwind CSS / DaisyUI.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154?style=flat-square&logo=reactquery&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![DaisyUI](https://img.shields.io/badge/DaisyUI-5-5A0EF8?style=flat-square&logo=daisyui&logoColor=white)

## Features

- Authentication (register, login, protected routes, password change, profile photo upload)
- Feed, post creation/editing/deletion, post details, and saved posts
- Comments CRUD, user discovery, notifications, and profile views
- Form validation with React Hook Form + Zod and toast feedback

## Structure

```text
src/
├── Components/        # Feature components (Auth, Home, PostCard, Comments, Discovery, Profile, etc.)
├── Context/           # Auth & app state providers
├── styles/            # Custom stylesheets
├── utils/             # Shared helpers
├── App.jsx            # Route definitions
└── main.jsx           # App entry point
```

## Setup

```bash
npm install
npm run dev
```
