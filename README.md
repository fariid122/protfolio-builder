# Portfolio Builder

Ready-to-run full-stack portfolio builder using:
- React + Vite
- Tailwind CSS
- Node.js + Express
- PostgreSQL
- Prisma ORM

## Requirements
- Node.js 18+
- PostgreSQL 14+

## Run

### 1. Backend
```bash
cd server
npm install
copy .env.example .env
```

Edit `.env` and set your PostgreSQL connection:
`DATABASE_URL="postgresql://postgres:password@localhost:5432/portfolio_builder?schema=public"`

Then:
```bash
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

### 2. Frontend
Open another terminal:
```bash
cd client
npm install
npm run dev
```

Open the URL shown by Vite, normally http://localhost:5173.

## Features
- Create and edit portfolio profile
- Add/delete skills
- Add/delete projects
- Add/delete experience
- Add/delete education
- Add/delete social links
- Live public portfolio preview
- PostgreSQL persistence
- Responsive Tailwind UI
