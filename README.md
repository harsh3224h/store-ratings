# Store Ratings Platform

A full-stack web app where users can rate stores on a scale of 1 to 5. There are three kinds of users — System Admin, Normal User, and Store Owner — and each one gets a different dashboard depending on their role, all behind a single login.

I built this to get comfortable with role-based auth and relational schema design, and to practice structuring a real full-stack app instead of a toy CRUD project.

## Tech Stack

Backend runs on Node.js + Express, written in TypeScript, with PostgreSQL as the database and Drizzle as the ORM. For the frontend I went with React + Vite, Redux Toolkit for state, React Router for navigation, and Tailwind for styling — also in TypeScript. Postgres runs locally through Docker Compose so setup doesn't depend on anyone having Postgres installed natively.

## What each role can do

**System Administrator**

The admin dashboard opens with a quick overview — total users, total stores, total ratings submitted so far. From there, admins can add new stores, normal users, or other admins, and browse full listings of stores (name, email, address, rating) or users (name, email, address, role). Listings can be filtered by name/email/address/role and sorted ascending or descending on the important columns. Clicking into a user shows their full profile, and if that user happens to be a store owner, their store's rating shows up too. Logout is session-based, nothing fancy.

**Normal User**

Signup asks for name, email, address, and password, all validated on both ends. Once logged in, users can browse every registered store, search by name or address, and open a store to see its overall rating alongside whatever rating they personally gave it (if any). Ratings can be submitted or edited any time — it's just 1 to 5, no half-stars or anything like that. Store listings are sortable the same way the admin ones are. Users can also change their password after logging in.

**Store Owner**

Simplest of the three roles — after logging in and optionally updating their password, an owner sees who's rated their store and what the average rating currently is. That list is sortable too.

## Validation rules

These are enforced on both the frontend and backend, not just one or the other:

- Name: 20–60 characters
- Email: standard format validation
- Password: 8–16 characters, needs at least one uppercase letter and one special character
- Address: capped at 400 characters
- Rating: integer, 1 through 5, nothing else accepted

## Project layout

```text
store-ratings/
├── backend/
│   ├── controllers/      # handles auth, stores, users, ratings
│   ├── db/                # db connection + Drizzle schema
│   ├── middlewares/       # JWT auth/authorization
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── docker-compose.yml
│   ├── drizzle.config.ts
│   └── package.json
└── frontend/
    ├── src/                # components, Redux slices, pages, layouts
    ├── public/
    ├── index.html
    ├── vite.config.ts
    └── package.json
```

## Running it locally

You'll need Node 18+, npm (or yarn), and Docker (or a Postgres instance already running somewhere).

**1. Spin up the database**

```bash
cd backend
docker-compose up -d
```

**2. Backend**

Copy the env template and fill it in:

```bash
cp .env.sample .env
```

```env
DATABASE_URL=postgres://postgres:example@localhost:5432/store-rating
JWT_SECRET=your_jwt_secret_key
ADMIN_EMAIL=admin@example.com
```

Then install and push the schema:

```bash
npm install
npm run db:push
npm run dev
```

**3. Frontend**

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

That should get both servers running — backend on its usual port, Vite dev server for the frontend on its own.
