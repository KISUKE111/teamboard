# TeamBoard study guide

This explains every file, how to test each step, and what your instructor may ask.
Read one step, open its files next to this page, run the test, then answer the questions without looking.

**How to work with it**
- Go in order. Each step uses the files of the step before.
- Commit one part when you can both explain it. Each step lists its files.
- Change something small in every step, break it, and fix it. That is the fastest way to understand it.

## The big picture

One request, from click to answer:

```
Page -> teamboardApi.js -> client.js (adds the token)
     -> app.js -> requireAuth -> route -> controller -> service -> model -> MySQL
     <- { "code": 0, "message": "ok", "data": ... }
```

| Layer | Its only job |
|---|---|
| Route | Connects an address to a controller |
| Controller | Reads the request, calls a service, sends the status code |
| Service | Checks input and permissions, applies the business rules |
| Model | Turns JavaScript into SQL for one table |

When something goes wrong, a service writes `throw new AppError(404, 'Task not found')`. Express catches it and `handleErrors` sends it to the browser. That is why the controllers have no try/catch.

---

## Step 1: Database connection

**Files:** `.env.example`, `.gitignore`, `database/schema.sql`, `backend/package.json`, `config/database.js`, `server.js`

| File | What it does |
|---|---|
| `.env.example` | Lists the settings the app needs. Your real `.env` has the secrets and is never committed. |
| `database/schema.sql` | Creates the 12 tables: the 5 from our first guide and 7 for our own features. `upgrade.sql` changes an older database without losing data. |
| `config/database.js` | Creates one Sequelize connection for the whole app. `underscored: true` changes `ownerId` into `owner_id`. |
| `server.js` | Checks that `JWT_SECRET` exists, connects to MySQL, then starts Express. If something fails, it prints the reason and stops. |

**Test:** run `npm start` in `backend`.
Expect `Database connected`, then `API running on http://localhost:3000`.
Then put a wrong password in `.env` and start again. Expect `Server could not start: Access denied...`.

**Questions**
1. `database.js`: Why do we read the password from `process.env`?
2. `database.js`: Why does the whole app share one `sequelize` object?
3. `server.js`: Why do we test the database before `app.listen`?
4. `server.js`: What would happen if `JWT_SECRET` was empty and we did not check it?
5. `schema.sql`: What does `ON DELETE CASCADE` do? Which tables use it?
6. `schema.sql`: Why can `assignee_id` be NULL but `created_by` cannot?

---

## Step 2: Models and relationships

**Files:** everything in `models/`

A **model** describes one table. `Task.findByPk(5)` becomes `SELECT ... FROM tasks WHERE id = 5`.

| File | What to notice |
|---|---|
| `User.js` | `password` stores a bcrypt hash, never the real password. |
| `Project.js` | `DATEONLY` is a date without a time, as the text `'2026-01-31'`. |
| `ProjectMember.js` | Two columns have `primaryKey: true`. Together they are one key, so a user cannot join twice. |
| `Task.js` | `timestamps: false`, because this table has no `created_at`. |
| `Comment.js` | Belongs to one task and one user. |
| The other models | See "New features" and "The 15 newest features" below. |
| `index.js` | Connects the models to each other. |

**The relationships**

| Relationship | Meaning | Foreign key |
|---|---|---|
| User 1:N Project | A user owns many projects, a project has one owner | `projects.owner_id` |
| User N:M Project | A user joins many projects, a project has many members | both keys in `project_members` |
| Project 1:N Task | A project has many tasks | `tasks.project_id` |
| User 1:N Task (assignee) | Who does the task | `tasks.assignee_id` |
| User 1:N Task (creator) | Who made the task | `tasks.created_by` |
| Task 1:N Comment | A task has many comments | `comments.task_id` |
| User 1:N Comment | A user writes many comments | `comments.user_id` |

- `hasMany` and `belongsTo` describe the same line in the ER diagram from its two ends. `belongsTo` is written on the model that holds the foreign key.
- MySQL cannot store a many-to-many relationship directly. We split it into two 1:N relationships with `project_members` in the middle.
- `as: 'assignee'` gives the relationship a name. Tasks point to users twice, so without names Sequelize could not know which user we want.

**Test:** in `backend`, run
```
node --env-file=../.env -e "require('./src/models').User.count().then(console.log)"
```
Expect a `SELECT count(*)` line and a number. The program stops by itself after a few seconds.

**Questions**
1. `User.js`: Why does `password` allow 255 characters when users type about 10?
2. `User.js`: `email` has `unique: true`. Which line in `schema.sql` really enforces this?
3. `Project.js`: Why is progress not a column?
4. `Project.js`: What does `updatedAt: false` tell Sequelize?
5. `ProjectMember.js`: Why does this table need no `id` column?
6. `ProjectMember.js`: What does MySQL do if we insert the same pair twice?
7. `Task.js`: What is the status of a new task, and where is that decided?
8. `Task.js`: Why is ENUM better here than free text?
9. `Comment.js`: Which two foreign keys does it have?
10. `Comment.js`: What happens to comments when their task is deleted?
11. `index.js`: Why do we need both `assignee` and `creator`?
12. `index.js`: Explain `Project.hasMany(Task)` and `Task.belongsTo(Project)` in your own words.

---

## Step 3: Register, login and auth middleware

**Files:** `app.js`, `middleware/errors.js`, `middleware/auth.js`, `services/validation.js`, `services/authService.js`, `controllers/sendData.js`, `controllers/authController.js`, `routes/authRoutes.js`, `config/seedAdmin.js`

**bcrypt in simple words**
- A hash goes one way: password to hash is possible, hash to password is not.
- bcrypt adds a random **salt**, so two users with the same password get different hashes.
- bcrypt is slow on purpose. `10` means 2^10 rounds. A login does not notice this, but an attacker who tries millions of passwords does.
- `bcrypt.compare` hashes the typed password with the same salt and compares the results.
- bcrypt only reads the first 72 bytes of a password.

**JWT in simple words**
- After login the server gives the browser a token with three parts: `header.payload.signature`.
- Our payload is the user id and the expiry time (2 hours).
- Anybody can **read** the payload, so we put no secrets in it.
- Nobody can **change** it, because the signature needs `JWT_SECRET`.
- The server does not store tokens. So logout means the browser deletes its copy.

**401 or 403?** 401: we do not know who you are. 403: we know you, but you may not do this.

| File | What it does |
|---|---|
| `app.js` | Builds the Express app. The order matters: read JSON, then auth, then routes, then errors. |
| `errors.js` | `AppError` is an error with a status. `handleErrors` turns every error into our JSON format and hides the details of unknown errors. |
| `auth.js` | `requireAuth` checks the token, loads the user and refuses blocked users. `requireAdmin` checks the role. |
| `validation.js` | Small functions that return a clean value or throw a 400 error. |
| `authService.js` | Register: check, hash, save. Login: find, compare, check status, sign the token. |
| `sendData.js` | Gives every success answer the same shape. |
| `authController.js`, `authRoutes.js` | Connect the three `/auth` addresses to the service. |
| `seedAdmin.js` | Creates the admin from `.env`, because register can only create normal users. |

**Test in Postman** (start with `npm run seed`, then `npm start`). Send JSON bodies.

| Request | Expect |
|---|---|
| POST `/api/auth/register` with name, email, password | 201, role `user`, no password in the answer |
| The same again | 409 |
| Password `1234567` | 400 |
| POST `/api/auth/login`, correct | 200 with `token` |
| POST `/api/auth/login`, wrong password | 401 |
| GET `/api/projects` without a token | 401 |
| GET `/api/projects` with header `Authorization: Bearer <token>` | 200 |

**Questions**
1. `app.js`: Why must `handleErrors` be last?
2. `app.js`: Why does `/api/auth` have no `requireAuth` here, but `/api/projects` does?
3. `errors.js`: Why do we answer only "Server error" for unknown errors?
4. `errors.js`: How does Express know that `handleErrors` is an error handler?
5. `auth.js`: The token already contains the id. Why do we still load the user from the database?
6. `auth.js`: What does `next()` do? What happens without it?
7. `validation.js`: The form already checks the input. Why check it again here?
8. `validation.js`: Why is `2026-02-30` not caught by the pattern `\d{4}-\d{2}-\d{2}` alone?
9. `authService.js`: Why is the message the same for a wrong email and a wrong password?
10. `authService.js`: Somebody sends `"role": "admin"` when registering. What happens?
11. `sendData.js`: Why is it good that every answer has the same shape?
12. `sendData.js`: Why do we not use it for a 204 answer?
13. `authController.js`: Why does `logout` do almost nothing?
14. `authController.js`: Where does an error from `authService.login` go?
15. `authRoutes.js`: Which of its routes needs a token, and why?
16. `authRoutes.js`: What is the full address of `router.post('/login')`?
17. `seedAdmin.js`: Why is the admin password not written in this file?
18. `seedAdmin.js`: What happens if you run it twice?

---

## Step 4: Projects and members

**Files:** `services/permissions.js`, `services/taskRules.js`, `services/projectService.js`, `middleware/checkId.js`, `controllers/projectController.js`, `routes/projectRoutes.js`

Every request on a project passes these checks, in this order:

1. Valid token? If not, 401.
2. Is the id a number? If not, 400.
3. Does the project exist? If not, 404.
4. Member or admin? If not, 403.
5. For edit, delete and members: owner or admin? If not, 403.
6. Is the input correct? If not, 400.

| File | What it does |
|---|---|
| `permissions.js` | Yes/no functions copied from our permission table. No database, so they are easy to test. |
| `taskRules.js` | Progress, overdue and today's date. |
| `projectService.js` | `findProjectForUser` does checks 3 and 4, `findProjectToManage` adds check 5. All other functions start with one of them. |
| `checkId.js` | Refuses addresses like `/projects/abc`. MySQL would read `'1abc'` as 1. |
| `projectController.js`, `projectRoutes.js` | Connect the addresses to the service. |

**Transactions.** Creating a project writes two rows: the project and its owner as a member. A transaction saves both or none. Removing a member uses one too: unassign the tasks, then remove the member.

**Test in Postman** with two users, A (owner) and B:

| Request | Expect |
|---|---|
| A: POST `/api/projects` with name, description, deadline `2030-01-31` | 201, progress 0 |
| B: GET `/api/projects/1` | 403 |
| A: POST `/api/projects/1/members` with B's email | 201 |
| The same again | 409 |
| B: GET `/api/projects/1` | 200 |
| B: DELETE `/api/projects/1` | 403 |
| A: DELETE `/api/projects/1/members/<A's id>` | 400 |

**Questions**
1. `permissions.js`: Why is `canDeleteTask` allowed to call `canManageProject`?
2. `permissions.js`: What is different between editing and deleting a comment?
3. `taskRules.js`: Why do we need the special case for 0 tasks?
4. `taskRules.js`: Why can we compare two dates with `<` although they are texts?
5. `projectService.js`: What could go wrong without the transaction in `createProject`?
6. `projectService.js`: Why does `listProjects` need the memberships first?
7. `checkId.js`: Explain the pattern `^[1-9]\d*$`.
8. `checkId.js`: When does Express run it?
9. `projectController.js`: Why is there no permission check here?
10. `projectController.js`: Which status codes does it send, and when?
11. `projectRoutes.js`: Where is the token checked for these routes?
12. `projectRoutes.js`: Why are the routes `/:id/tasks` in this file?

---

## Step 5: Tasks, comments, dashboard and admin

**Files:** `taskService.js`, `commentService.js`, `dashboardService.js`, `adminService.js`, and their controllers and routes

| File | What it does |
|---|---|
| `taskService.js` | `readTaskFields` checks only the fields that were sent, so PUT can change just the status. `checkAssignee` refuses people outside the project. |
| `commentService.js` | A comment is in a task, and a task is in a project. So `findCommentForUser` calls `findTaskForUser`, which calls `findProjectForUser`. |
| `dashboardService.js` | Counts my tasks, my overdue tasks and my projects. |
| `adminService.js` | Lists users with totals and changes a user's status. |
| Controllers and routes | The same pattern as in Step 4. |

**Why nobody can change the project or creator of a task:** `readTaskFields` copies only known fields. If somebody sends `createdBy: 9`, it is ignored.

**SQL injection:** Sequelize escapes the values we put in `where`, so the text a user types cannot become SQL.

**Test in Postman**

| Request | Expect |
|---|---|
| POST `/api/projects/1/tasks` without title | 400 |
| POST with title, dueDate `2020-01-10`, assigneeId of B | 201, `isOverdue` true |
| POST with assigneeId of a non-member | 400 |
| PUT `/api/tasks/1` with `{"status":"done"}` | 200, `isOverdue` false |
| GET `/api/projects/1` | progress went up |
| GET `/api/projects/1/tasks?status=done` | only done tasks |
| B: POST `/api/tasks/1/comments` with content | 201 |
| A: PUT that comment | 403 |
| A: DELETE that comment | 204, because A is the owner |
| B: GET `/api/admin/users` | 403 |
| Admin: PUT `/api/admin/users/<B's id>/status` with `{"status":"blocked"}` | 200 |
| B with the old token: GET `/api/projects` | 403 |

**Questions**
1. `taskService.js`: What is the difference between `undefined` and `null` for `assigneeId`?
2. `taskService.js`: Why does `updateTask` read the task again at the end?
3. `commentService.js`: How do we know which project a comment belongs to?
4. `commentService.js`: A user is removed from a project. Can they still edit their old comment? Why?
5. `dashboardService.js`: Which three conditions make a task count as overdue here?
6. `dashboardService.js`: Why do we count in MySQL and not load all tasks?
7. `adminService.js`: Why do we send `toPublicUser(user)` and not `user`?
8. `adminService.js`: Why do the totals not change when you search?
   - Extra: Why must the server refuse to block an admin, if the button is already hidden?
   - Extra: Why does a new admin have to log in again to see the Admin menu? (Look at `session.js`.)
9. Controllers: `req.params.id` has two meanings in `taskController.js`. Which ones?
10. Controllers: Why does DELETE send 204 and no JSON?
11. Routes: In `app.js`, why does `/api/admin` have two middleware functions?
12. Routes: What does the server answer for an address that does not exist?

---

## Step 6: React frontend

**Files:** everything in `frontend/`

### Setup and `api/`

| File | What it does |
|---|---|
| `vite.config.js` | Passes `/api` calls from port 5173 to Express on port 3000. |
| `index.html`, `main.jsx` | Start React inside `<div id="root">`. |
| `App.jsx` | The list of pages and their addresses. |
| `api/session.js` | Saves the token and user in `localStorage`. |
| `api/client.js` | Axios with two **interceptors**: one adds the token to each request, one unpacks each answer and handles errors. |
| `api/teamboardApi.js` | One short function for each route in our API table. |

### `components/`

| File | What it does |
|---|---|
| `useLoad.js` | A custom hook: loads data, remembers data or error, and can load again. |
| `PageState.jsx` | Shows the loading circle or the error with a Retry button. |
| `runAction.js` | Runs a save or delete and shows the server's message if it fails. |
| `permissions.js` | Decides which buttons to show. |
| `AppLayout.jsx` | Side menu, dark mode, profile, logout. Sends visitors without a token to Login. |
| `AuthCard.jsx` | The box around Login and Register. |
| `ProjectForm.jsx`, `TaskForm.jsx` | Pop-ups for new and edit. |
| `TaskCard.jsx`, `taskOptions.js` | One task on the board, and the texts and colors for status and priority. |
| `CommentItem.jsx` | One comment with its edit mode. |

### `pages/`

| File | Loads | Notice |
|---|---|---|
| `LoginPage.jsx` | - | Saves the token, then goes to Projects |
| `RegisterPage.jsx` | - | Goes to Login after success |
| `ProjectsPage.jsx` | dashboard, projects | Has an empty state |
| `ProjectPage.jsx` | project | One `activeTab` value decides which panel is open |
| `TaskDetailPage.jsx` | task first, then the rest | The task tells us the project id |
| `AdminPage.jsx` | users and totals | A normal user sees the server's 403 message |

**Three React ideas to know**
- **State** (`useState`): when it changes, React draws the component again.
- **Props**: values a parent gives to a child, for example `task` to `TaskCard`.
- **Effect** (`useEffect`): code that runs after drawing, here to load data.

**Test:** backend running, then `npm run dev` in `frontend`. Open http://localhost:5173.

| Do this | Expect |
|---|---|
| Open the site without login | Login page |
| Log in with a wrong password | Red message |
| Create a project | It appears with "0% done" |
| Add 2 tasks, set one to Done | Progress 50% |
| Create a task with an old date | Red "Overdue" tag |
| Log in as a member | No "Edit project" or "Delete project" button |
| Member opens `/admin` | "Only an admin can do this" |
| Admin blocks a user who is logged in | Their next click sends them to Login |
| Stop the backend and refresh | Error message with a Retry button |

**Questions**
1. `vite.config.js`: What would the browser complain about without the proxy?
2. `vite.config.js`: Which program listens on port 5173, and which on 3000?
3. `main.jsx`: What does `createRoot` do?
4. `main.jsx`: Why is `App` inside `BrowserRouter`?
5. `App.jsx`: What does `path="*"` do?
6. `App.jsx`: Why are six pages inside the `AppLayout` route?
7. `session.js`: What happens if a user changes their role to `admin` in `localStorage`?
8. `session.js`: Why do we need `JSON.stringify`?
9. `client.js`: What is an interceptor?
10. `client.js`: Why do we check `getToken()` before going to the login page?
11. `teamboardApi.js`: Why is this better than calling Axios inside each page?
12. `teamboardApi.js`: What do these functions return?
13. `useLoad.js`: When does it load the data again?
14. `useLoad.js`: Why does its name start with "use"?
15. `PageState.jsx`: Which two states does it show?
16. `PageState.jsx`: Which states does NFR-06 ask for, and where is the third one?
17. `runAction.js`: Why does it return true or false?
18. `runAction.js`: Where does the text in the red message come from?
19. `permissions.js`: Is it safe that this code runs in the browser? Why?
20. `permissions.js`: Where is the real check?
21. `AppLayout.jsx`: What is `<Outlet />`?
22. `AppLayout.jsx`: Why do we clear the session even if the logout request fails?
23. `AuthCard.jsx`: What is `children`?
24. `AuthCard.jsx`: Why is it a separate component?
25. `ProjectForm.jsx`: How does it know if it should create or edit?
26. `ProjectForm.jsx`: When does the pop-up close?
27. `TaskForm.jsx`: Why do we send `null` when nobody is selected?
28. `TaskForm.jsx`: Where do the names in the assignee list come from?
29. `TeamPanel.jsx`: Who sees the Remove button, and next to whom?
30. `TeamPanel.jsx`: Why do we call `reload` after adding?
31. `TaskCard.jsx`: What does the card do when the status changes?
32. `TaskCard.jsx`: What does `?? 'Nobody'` mean?
33. `taskOptions.js`: Why do we store `in_progress` but show "In Progress"?
34. `taskOptions.js`: What must you change to add a new priority? (More than one file!)
35. `CommentItem.jsx`: What is stored in its two states?
36. `CommentItem.jsx`: Why does Cancel not change the comment?
37. `LoginPage.jsx`: What does `saveSession` receive?
38. `LoginPage.jsx`: Why does a wrong password not reload the page?
39. `RegisterPage.jsx`: What happens after success?
40. `RegisterPage.jsx`: Where are the 8 characters checked? (Two places.)
41. `ProjectsPage.jsx`: What does `Promise.all` do?
42. `ProjectsPage.jsx`: Why does the list change after `setSearch`?
43. `ProjectPage.jsx`: How does it know which tab to show?
44. `ProjectPage.jsx`: Why does `BoardPanel` get `onChanged={reload}`?
45. `TaskDetailPage.jsx`: Why can we not load everything at the same time?
46. `TaskDetailPage.jsx`: Which rule decides if "Delete task" is visible?
47. `AdminPage.jsx`: What does `render` do in a table column?
48. `AdminPage.jsx`: A normal user opens `/admin`. What stops them?

---

## New features: submitted files and daily progress

No new library was added.

### How a file is submitted

1. The member picks a file. The page checks that it is not over 5 MB.
2. Axios sends the file itself as the request body. The file name goes in the `X-File-Name` header.
3. `express.raw` reads the body into a `Buffer` (a list of bytes) and stops above 5 MB.
4. The service checks membership and saves the bytes in the `content` column.
5. The status starts as `submitted`. Only an admin can change it to `confirmed`.

**Why in MySQL and not in a folder?** Deleting a project then also deletes its files (`ON DELETE CASCADE`), and a database backup has everything. The downside: the database gets big. A large app would store files outside the database.

### How daily progress works

- `task_progress` has one row for each task and day. The key is (`task_id`, `progress_date`).
- Saving twice on one day changes the same row. On the next day a new row starts, so we keep a history.
- The bar shows the percent of the newest day.
- It is separate from the project progress, which is still done tasks / all tasks.

| File | What it does |
|---|---|
| `models/Submission.js` | One submitted file. `BLOB('medium')` stores bytes. |
| `models/TaskProgress.js` | The percent of one task on one day, and who set it. |
| `services/submissionService.js` | Lists, saves, downloads and confirms files. Lists leave out `content`, so they stay fast. |
| `services/progressService.js` | Reads the history and saves today's percent. |
| `controllers/submissionController.js`, `controllers/progressController.js` | Connect the requests to the services. |
| `routes/submissionRoutes.js` | The download address. The other new routes are in `projectRoutes.js`, `taskRoutes.js` and `adminRoutes.js`. |
| `components/DailyProgress.jsx` | The bar, the field for today and the earlier days. |
| `components/FilesPanel.jsx`, `components/FileButton.jsx` | The list of files and the "Submit a file" button. |
| `components/SubmissionTable.jsx` | The list of files. The project page and the admin page both use it. |

Small changes: `taskRules.js` (`getLatestPercent`), `validation.js` (`readPercent`), `taskService.js` (adds `progress`), `errors.js` (message for large files), `client.js` (downloads), `TaskCard.jsx`, `TaskDetailPage.jsx`, `AdminPage.jsx`.

**Test**

| Do this | Expect |
|---|---|
| Member: open a project, click **Files**, submit a file | It is listed as `submitted`, without a Confirm button |
| Submit a file over 5 MB | "A file can have at most 5 MB" |
| Click **Download** | You get the same file |
| Admin: open **Admin**, download the file, click **Confirm** | The status becomes `confirmed` |
| Member: open a task, set 40, click **Save** | The bar shows 40% and today's date is listed |
| Set 60 on the same day | Still one line for today, now 60% |
| Do it again tomorrow | A second line appears |

**Questions**
1. `Submission.js`: What is a BLOB?
2. `Submission.js`: Which status does a new file have, and who can change it?
3. `TaskProgress.js`: Why is the key made of two columns?
4. `TaskProgress.js`: Why do we store `userId` here?
5. `submissionService.js`: Why do the lists leave out `content`?
6. `submissionService.js`: Why does `getFile` call `findProjectForUser`?
7. `progressService.js`: Why does the server choose the date and not the browser?
8. `progressService.js`: When does it update a row, and when does it create one?
9. `submissionController.js`: Why is `req.body` not JSON in `create`?
10. `submissionController.js`: What does `attachment` tell the browser?
11. `progressController.js`: Which service functions does it call?
12. `progressController.js`: What is the full address of `setToday`?
13. `submissionRoutes.js`: Where is the token checked for a download?
14. `submissionRoutes.js`: Why are the confirm and list-all routes in `adminRoutes.js`?
15. `DailyProgress.jsx`: What do `min` and `max` protect, and what protects the API?
16. `DailyProgress.jsx`: What does `onSaved` do?
17. `FileButton.jsx`: Why does `handleBeforeUpload` return false?
18. `FileButton.jsx`: Why check the file size here if the server checks it too?
19. `SubmissionTable.jsx`: Why is a normal link not enough for the download?
20. `SubmissionTable.jsx`: When is the Confirm button visible, and when is "New version"?

---

## The 15 newest features

No new library was added.

| Feature | Where to look |
|---|---|
| Chart of tasks by status | `countByStatus` in `taskRules.js`, `StatusChart.jsx` |
| "Not updated today" | `needsUpdate` in `taskRules.js`, `TaskTags.jsx` |
| Reject a file with a reason | `checkSubmission` in `submissionService.js`, `RejectForm.jsx` |
| My tasks | `listMyTasks` in `taskService.js`, `MyTasksPage.jsx` |
| Sort and filter tasks | `listTasks` in `taskService.js`, `BoardPanel.jsx` |
| Link a file to a task | `task_id` in `submissions`, `FilesPanel.jsx` |
| Activity history | `logActivity.js`, `ActivityPanel.jsx` |
| Edit my profile | `updateProfile` in `authService.js`, `ProfilePage.jsx` |
| Dark mode | `theme.js`, `App.jsx` |
| Long lists | `readLimit` in `validation.js`, `ShowMore.jsx` |
| Pinned projects | `listProjects` in `projectService.js`, `ProjectsPage.jsx` |
| Checklist | `checklistService.js`, `Checklist.jsx` |
| Labels | `saveLabels` in `taskService.js`, `TaskForm.jsx` |
| Team workload | `countWorkload` in `taskRules.js`, `TeamPanel.jsx` |
| File versions | `readVersionFields` in `submissionService.js`, `SubmissionTable.jsx` |

### New tables and columns

| Table | Relationship | Notice |
|---|---|---|
| `labels` | Project 1:N Label | `UNIQUE (project_id, name)`: no label twice in one project |
| `task_labels` | Task N:M Label | The same idea as `project_members` |
| `checklist_items` | Task 1:N item | Deleted together with the task |
| `pinned_projects` | User N:M Project | Each user has their own pins |
| `activities` | Project 1:N activity | One line for each change |
| `submissions` (changed) | Task 1:N file, and file 1:N version | `original_id` points to the first version, in the same table |

### Four ideas to understand

- **LIMIT and total.** `LIMIT 20` makes MySQL send only 20 rows. We also send `total`, so the page knows if "Show 20 more" is needed. The button asks for 40, then 60.
- **`separate: true`.** One big JOIN of tasks, labels and checklists repeats rows: 3 labels and 5 steps give 15 rows for one task. Separate queries avoid this.
- **A foreign key to the same table.** Version 2 and 3 both store the id of version 1 in `original_id`. So all versions of a file are easy to find.
- **Theme.** `ConfigProvider` gives all Ant Design components our colors. Dark mode only swaps the colors, the pages stay the same.

### Test

| Do this | Expect |
|---|---|
| Set a task to In Progress | The blue part of the chart appears |
| Create a task | It has the tag "Not updated today". Save its daily progress and the tag goes away |
| Add labels `bug` and `design`, then filter by `bug` | Only tasks with that label |
| Open a task and add two steps, tick one | "1 of 2 done", and "1/2 steps" on the board |
| Open **Team** | Open and overdue tasks for each member |
| Open **Activity** | "Sam moved ... to In Progress" |
| Pin a project | It moves to the top, only for you |
| Submit a file on a task, reject it as admin | The member sees the reason in red |
| Click **New version** on that file | v2 is `submitted`, version 1 is under the + sign |
| Change your password with a wrong current one | "Your current password is wrong" |
| Turn on dark mode and refresh | It stays dark |

### Questions

1. `Label.js`: Why does a label belong to a project and not to everybody?
2. `Label.js`: What happens to the labels when the project is deleted?
3. `TaskLabel.js`: Which kind of relationship needs this table?
4. `TaskLabel.js`: What is its primary key?
5. `ChecklistItem.js`: What does `defaultValue: false` do?
6. `ChecklistItem.js`: How does MySQL store true and false?
7. `PinnedProject.js`: Why is "pinned" not a column in `projects`?
8. `PinnedProject.js`: Why can an admin pin a project without being a member?
9. `Activity.js`: Why do we store `userId` and not the name?
10. `Activity.js`: Why does it have `updatedAt: false`?
11. `logActivity.js`: Which services call it?
12. `logActivity.js`: Why is it in its own file? (Hint: `projectService.js` and `taskService.js` both need it.)
13. `checklistService.js`: How do we check that the user may change an item?
14. `checklistService.js`: What happens if `isDone` is the text `"yes"`?
15. `checklistController.js`: Which status code does each function send?
16. `checklistController.js`: What does `req.params.id` mean in `create`, and in `update`?
17. `checklistRoutes.js`: Where are the list and create routes?
18. `checklistRoutes.js`: What does `router.param` do here?
19. `upgrade.sql`: Why do we need it if we have `schema.sql`?
20. `upgrade.sql`: What does `MODIFY status` change?
21. `theme.js`: Where is the user's choice stored?
22. `theme.js`: What is a token?
23. `StatusChart.jsx`: How does `flexGrow` make the parts the right size?
24. `StatusChart.jsx`: Why does the chart also have an `aria-label`?
25. `ShowMore.jsx`: When does it show nothing?
26. `ShowMore.jsx`: What does `onShowMore` change in the page?
27. `TaskTags.jsx`: How does a label get its color?
28. `TaskTags.jsx`: Which pages use it?
29. `BoardPanel.jsx`: What happens after you choose a filter?
30. `BoardPanel.jsx`: Why do we set the limit back to 20 then?
31. `TeamPanel.jsx`: Why do we put `members` and `workload` together?
32. `TeamPanel.jsx`: When is there an Action column?
33. `ActivityPanel.jsx`: Where does the name in front of each line come from?
34. `ActivityPanel.jsx`: How many lines can it show, and who decides?
35. `FileButton.jsx`: What can `target` contain?
36. `FileButton.jsx`: What does `...buttonProps` do?
37. `FilesPanel.jsx`: Which two pages use it, and what is different?
38. `FilesPanel.jsx`: When does it load the files again?
39. `RejectForm.jsx`: Where is the reason checked? (Two places.)
40. `RejectForm.jsx`: Who can read the reason?
41. `Checklist.jsx`: What does the `change` function do for us?
42. `Checklist.jsx`: Why is `doneCount` not a state?
43. `MyTasksPage.jsx`: Why does a task leave the list when you set it to Done?
44. `MyTasksPage.jsx`: Who puts the overdue tasks first, the page or the server?
45. `ProfilePage.jsx`: Why do we call `saveUser` after saving?
46. `ProfilePage.jsx`: Why do we ask for the current password?

---

## Icons, new design and deleting files

### Deleting a file

1. The admin clicks **Delete** and confirms.
2. `DELETE /api/admin/submissions/:id` passes `requireAuth` and `requireAdmin`.
3. The service deletes the **first** version. The later versions point to it with `original_id`, so `ON DELETE CASCADE` removes them too.
4. The history gets a line, and the server answers 204.

### The design files

| File | What it does |
|---|---|
| `theme.js` | All colors. `ACCENT` is the yellow of the buttons and the open menu item. |
| `styles.css` | Hover and keyboard focus, because inline styles cannot do that. |
| `Icon.jsx` | Our icons as SVG lines. SVG is a drawing made of text, so we need no icon library. |
| `TitleLink.jsx` | A project or task title with a round arrow, so everybody sees that it opens. |
| `BackLink.jsx` | The "All projects" and "Back to ..." buttons. |
| `PanelTitle.jsx`, `Logo.jsx`, `StatCard.jsx` | Small pieces that several pages use. |
| `ProjectCard.jsx` | One project on the dashboard. The pin is filled when the project is pinned. |
| `MyTasksPanel.jsx` | My next 5 tasks on the dashboard. The check button marks a task as done. |
| `dueText.js` | Shows "Today" and "Tomorrow" instead of a date. |

### Test

| Do this | Expect |
|---|---|
| Admin: delete a file with two versions | Both versions are gone. The history shows it |
| Member: look at the same list | No Delete button |
| Click the pin on a project | The pin is filled and the project moves to the top |
| Move the mouse over a task title | The arrow becomes yellow |
| Click the check next to a task on the dashboard | The task leaves the list |

### Questions

1. `Icon.jsx`: What does `currentColor` do?
2. `Icon.jsx`: How would you add a new icon?
3. `styles.css`: Why can we not write `:hover` in an inline style?
4. `styles.css`: Who needs `:focus-visible`?
5. `TitleLink.jsx`: Why is this one component and not copied to every page?
6. `TitleLink.jsx`: Where does its text color come from?
7. `BackLink.jsx`: Which two pages use it?
8. `BackLink.jsx`: Why is it a link and not a button?
9. `PanelTitle.jsx`: What are its two props?
10. `PanelTitle.jsx`: Where do we use it outside of a card?
11. `Logo.jsx`: On which pages do you see it?
12. `Logo.jsx`: Where do `ACCENT` and `INK` come from?
13. `StatCard.jsx`: When is the number red?
14. `StatCard.jsx`: What does `isWarning = false` mean in the props?
15. `ProjectCard.jsx`: How do we show that a project is pinned?
16. `ProjectCard.jsx`: Why does the round button need an `aria-label`?
17. `MyTasksPanel.jsx`: What happens on the server when you click the check?
18. `MyTasksPanel.jsx`: Why does it show only 5 tasks?
19. `dueText.js`: What does it return for a date next week?
20. `dueText.js`: Why do we use the user's time zone here?

---

## Tests

| File | What it tests | Command (in `backend`) |
|---|---|---|
| `tests/rules.test.js` | 20 unit tests: progress, daily progress, chart, workload, overdue, input, permissions | `npm test` |
| `tests/api.test.js` | TC-01 to TC-37 and one business rule, on the real API and MySQL | `npm run test:api` |

- A **unit test** checks one function alone. It is fast and needs no database.
- A **functional test** checks the whole path: route, middleware, service and database.
- `npm run test:api` needs a running server and the admin from `npm run seed`.
- If one early API test fails, later ones often fail too, because they use its data. Fix the first one first.

Fill in Pass/Fail in your D-3 report from **your own** run. If something fails, write it in the bug log; that is what the bug log is for.

**Questions**
1. `rules.test.js`: Why do we give `isOverdue` a fixed "today"?
2. `rules.test.js`: Change `<` to `<=` in `isOverdue`. Which test fails, and why is that good?
3. `api.test.js`: Why do the emails contain a number that changes on every run?
4. `api.test.js`: Why does TC-08 run after TC-09?

---

## Decisions we made where the guide says nothing

Be ready to defend these, or change them.

| Decision | Where |
|---|---|
| "My tasks" counts all tasks assigned to me, also done ones | `dashboardService.js` |
| Trying to remove the owner gives 400 | `projectService.js` |
| An admin sees all projects, but can only be assigned tasks after joining the project | `projectService.js`, `taskService.js` |
| Blocked users get the special code 40302, so the frontend can log them out | `middleware/auth.js`, `api/client.js` |
| A task due today is not overdue yet. "Today" is the server's date | `taskRules.js` |
| A description can have at most 10,000 characters, so it fits in a TEXT column | `validation.js` |
| Any project member can set the daily progress of a task, not only the assignee | `progressService.js` |
| 100% daily progress does not change the task to Done. You still choose the status | `progressService.js` |
| All project members can see and download the project's files | `submissionService.js` |
| The admin decides once: a rejected file needs a new version | `submissionService.js` |
| Only an admin can delete a file, and all its versions are deleted together | `submissionService.js` |
| Only the member who submitted a file can add a new version | `submissionService.js` |
| If a task is deleted, its files stay in the project | `schema.sql`, `ON DELETE SET NULL` |
| "Not updated today" is for every unfinished task, also To Do tasks | `taskRules.js` |
| "My tasks" on the page shows only unfinished tasks, the number on the dashboard counts all | `taskService.js`, `dashboardService.js` |
| The history shows the last 50 changes, but not comments, checklists or daily progress | `projectService.js` |
| After a password change, old tokens still work until they expire (2 hours) | `authService.js` |
| Admins cannot be blocked, not by themselves and not by other admins | `adminService.js` |
| An admin can make any active user admin. The website cannot take the role away again | `adminService.js` |

## If something does not work

| Message | Likely reason |
|---|---|
| `../.env: not found` | You did not copy `.env.example` to `.env` |
| `JWT_SECRET is missing in .env` | Fill it in, see the README |
| `ECONNREFUSED` at start | MySQL is not running, or the port is wrong |
| `Access denied` | Wrong `DB_USER` or `DB_PASSWORD`. Put it in double quotes if it contains `#` |
| `Unknown database` or `Table ... doesn't exist` | Do the database part of the README again |
| `Unknown column` or `Table 'teamboard.labels' doesn't exist` | Your database is older than the code. Run `database/upgrade.sql` once |
| `Duplicate column name` when you run `upgrade.sql` | You already ran it. Nothing is wrong |
| `EADDRINUSE` | Another program uses port 3000. Often it is your old server |
| "Cannot reach the server" in the browser | The backend is not running |
| TC-17 fails first | Run `npm run seed`, and check `ADMIN_EMAIL` and `ADMIN_PASSWORD` |
