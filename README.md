# TeamBoard

A web app where a student team manages projects, tasks, deadlines and progress.

## Features
- Register, log in, log out
- Projects with a deadline, members and progress
- Tasks with assignee, due date, priority, status, search and filter
- Comments on tasks
- Chart of tasks by status for each project
- Labels, checklists and daily progress for each task, with a "Not updated today" tag
- Sort tasks, and filter by status, priority, assignee or label
- Members submit files (up to 5 MB) and new versions, an admin confirms, rejects (with a reason) or deletes them
- Team workload and activity history for each project
- Dashboard counts, a "My tasks" page and pinned projects
- Edit my profile, dark mode, long lists load 20 rows at a time
- Admin: list, block and unblock users, make a user admin, system totals

## Tech stack
React 18, Vite, Ant Design, React Router, Axios, Express 5, Sequelize 6, MySQL 8, jsonwebtoken, bcrypt, Jest.

## Prerequisites
- Node.js 20.19 or newer
- MySQL 8

## Setup
1. Copy `.env.example` to `.env` and fill in every value. For `JWT_SECRET`, run this and paste the result:
   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
2. In this folder run `mysql -u root -p`, then:
   ```sql
   CREATE DATABASE teamboard;
   USE teamboard;
   SOURCE database/schema.sql;
   ```
3. Start the backend:
   ```
   cd backend
   npm install
   npm run seed
   npm start
   ```
4. Start the frontend in a second terminal:
   ```
   cd frontend
   npm install
   npm run dev
   ```
5. Open http://localhost:5173

## Update an older database
If you already have the 7 old tables, run `database/upgrade.sql` once. It keeps your data.

## Demo admin login
Use the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your `.env`. `npm run seed` creates this account.

## Tests
In `backend`:
- `npm test` runs the unit tests. No server or database needed.
- `npm run test:api` runs TC-01 to TC-37 against the running server. It leaves three test users in the database.

## Cited code
No code was copied from an open-source project. The code was written with help from an AI assistant (Claude).
