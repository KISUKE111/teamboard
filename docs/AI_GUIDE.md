# TeamBoard: guide for AI assistants

## Rules
- We are students and must explain every line. Help us learn; do not dump the whole project.
- Do one small step at a time, then stop and wait until we have run it.
- Use only: React 18, Vite, Ant Design, React Router, Axios, Express, Sequelize, MySQL 8, jsonwebtoken, bcrypt, Jest. Ask before adding any library.
- Follow the schema, API table, permissions, business rules and folders exactly. Do not invent features.
- Write short, simple code with clear names, a few useful comments and no unused code. Use async/await.
- Check input and permissions on the server, not only in the UI.
- Explain each file in simple English, then ask us 2 questions about it.
- Tell us how to test the step and what result to expect. If unsure, say so.
- Never put secrets in code. Say when code is adapted from an open-source source so we can cite it.

## Permissions
Roles: user, admin. Owner = projects.owner_id. Members view the project and create/edit its tasks. Only owner/admin edit or delete a project and manage members. Task delete: creator, owner, admin. Comment edit: author, admin. Comment delete: author, owner, admin. Submissions: any member or admin can submit, list and download files of the project; only admin confirms, rejects or deletes. Only the member who submitted a file adds a new version. Checklist, labels: any member or admin. Pins belong to one user. Daily task progress: any member or admin. Admin only: /admin routes.

## Business rules
Creating a project adds the owner to project_members. Assignee must be a member. Owner cannot be removed; removing a member unassigns their tasks in that project. Blocked users get 403 on login and on every request. Register always creates role user; the first admin comes from a seed script, and an admin can make other active users admin. Admins cannot be blocked. JWT expires in 2h; logout deletes it on the client. Progress = done/all tasks (0 if none). Overdue = not done and due_date before today. Password 8+ characters. A submitted file has at most 5 MB and starts as submitted; admin changes it once to confirmed or rejected (reason required). A new version gets the next number and keeps the task of the first version. Each task has one progress percent (0-100) per day; saving again on the same day replaces it, the server sets the date, and the bar shows the newest day. Task progress does not change the task status or the project progress.
Response: {"code":0,"message":"ok","data":...}; errors use a non-zero code. 204 has no body. Errors: 400, 401, 403, 404, 409, 500.
Folders: frontend/src/{api,pages,components}; backend/src/{routes,controllers,services,models,middleware,config}; backend/tests; database/schema.sql.
Lists of projects and tasks return {items,total}, 20 rows unless ?limit is sent. Labels are lower case, at most 10 for each task. An unfinished task without progress today is "Not updated today". Changing the password needs the current one.
Pages: Login, Register, Projects, Project (tabs Board, Files, Team, Activity), Task detail, My tasks, Profile, Admin.

## schema.sql
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  status ENUM('active','blocked') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  deadline DATE NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id)
);
CREATE TABLE project_members (
  project_id INT NOT NULL,
  user_id INT NOT NULL,
  joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (project_id, user_id),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  assignee_id INT NULL,
  created_by INT NOT NULL,
  title VARCHAR(120) NOT NULL,
  description TEXT,
  status ENUM('todo','in_progress','done') NOT NULL DEFAULT 'todo',
  priority ENUM('low','medium','high') NOT NULL DEFAULT 'medium',
  due_date DATE NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (assignee_id) REFERENCES users(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);
CREATE TABLE comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  task_id INT NOT NULL,
  user_id INT NOT NULL,
  content VARCHAR(500) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE TABLE submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  user_id INT NOT NULL,
  task_id INT NULL,
  original_id INT NULL,
  version INT NOT NULL DEFAULT 1,
  file_name VARCHAR(255) NOT NULL,
  content MEDIUMBLOB NOT NULL,
  status ENUM('submitted','confirmed','rejected') NOT NULL DEFAULT 'submitted',
  reject_reason VARCHAR(300) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (original_id, version),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
  FOREIGN KEY (original_id) REFERENCES submissions(id) ON DELETE CASCADE
);
CREATE TABLE task_progress (
  task_id INT NOT NULL,
  progress_date DATE NOT NULL,
  user_id INT NOT NULL,
  percent TINYINT UNSIGNED NOT NULL,
  PRIMARY KEY (task_id, progress_date),
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE TABLE labels (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  name VARCHAR(30) NOT NULL,
  UNIQUE (project_id, name),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE TABLE task_labels (
  task_id INT NOT NULL,
  label_id INT NOT NULL,
  PRIMARY KEY (task_id, label_id),
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (label_id) REFERENCES labels(id) ON DELETE CASCADE
);
CREATE TABLE checklist_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  task_id INT NOT NULL,
  title VARCHAR(120) NOT NULL,
  is_done BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);
CREATE TABLE pinned_projects (
  user_id INT NOT NULL,
  project_id INT NOT NULL,
  PRIMARY KEY (user_id, project_id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE TABLE activities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  user_id INT NOT NULL,
  message VARCHAR(500) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## API (base /api)
| Method | Path | Send | Success |
|---|---|---|---|
| POST | /auth/register | name, email, password | 201 user |
| POST | /auth/login | email, password | 200 token, user |
| POST | /auth/logout | - | 200 |
| PUT | /auth/me | name, currentPassword, newPassword | 200 user |
| GET | /projects | ?search, ?limit | 200 {items, total}, pinned first |
| POST | /projects | name, description, deadline | 201 project |
| GET | /projects/:id | - | 200 project |
| PUT | /projects/:id | name, description, deadline | 200 project |
| DELETE | /projects/:id | - | 204 |
| GET | /projects/:id/members | - | 200 list |
| POST | /projects/:id/members | email | 201 member |
| DELETE | /projects/:id/members/:userId | - | 204 |
| PUT, DELETE | /projects/:id/pin | - | 204 |
| GET | /projects/:id/workload | - | 200 open and overdue for each member |
| GET | /projects/:id/activity | - | 200 last 50 changes |
| GET | /projects/:id/labels | - | 200 list |
| GET | /projects/:id/tasks | ?status, ?priority, ?assigneeId, ?labelId, ?search, ?sort, ?limit | 200 {items, total} |
| POST | /projects/:id/tasks | title, description, assigneeId, priority, dueDate, labels | 201 task |
| GET | /tasks/:id | - | 200 task |
| PUT | /tasks/:id | any task field, status | 200 task |
| DELETE | /tasks/:id | - | 204 |
| GET | /tasks/:id/comments | - | 200 list |
| POST | /tasks/:id/comments | content | 201 comment |
| PUT | /comments/:id | content | 200 comment |
| DELETE | /comments/:id | - | 204 |
| GET, POST | /tasks/:id/checklist | title (POST) | 200 list, 201 item |
| PUT, DELETE | /checklist/:id | isDone (PUT) | 200 item, 204 |
| GET | /tasks/:id/progress | - | 200 list, newest day first |
| PUT | /tasks/:id/progress | percent (for today) | 200 list |
| GET | /projects/:id/submissions | ?taskId | 200 list |
| POST | /projects/:id/submissions | the file as body, X-File-Name header, ?taskId or ?originalId | 201 submission |
| GET | /submissions/:id/file | - | 200 the file |
| GET | /dashboard | - | 200 my counts, overdue |
| GET | /dashboard/tasks | ?limit | 200 my unfinished tasks {items, total} |
| GET | /admin/users | ?search | 200 users, totals |
| PUT | /admin/users/:id/status | status | 200 user |
| PUT | /admin/users/:id/make-admin | - | 200 user |
| GET | /admin/submissions | - | 200 list |
| PUT | /admin/submissions/:id/confirm | - | 200 submission |
| PUT | /admin/submissions/:id/reject | reason | 200 submission |
| DELETE | /admin/submissions/:id | - | 204, deletes all versions of the file |

## Steps
- Step 1: Following our guide, set up the backend folders and database connection only.
- Step 2: Add the Sequelize models that match schema.sql. Explain the relationships.
- Step 3: Add register, login and auth middleware. Explain JWT and bcrypt.
- Step 4: Add the projects and members routes with permission checks.
- Step 5: Add task and comment routes, then dashboard and admin routes.
- Step 6: Set up React, routing and Axios interceptors, then build one page at a time.
- Step 7: Help us write the unit tests and find bugs. Do not mark tests as passed for us.
- Any time: Quiz me on this file as my instructor would.
