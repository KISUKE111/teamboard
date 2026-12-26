-- Run this ONCE if your database already has the 7 old tables.
-- It keeps your users, projects, tasks and files.
-- For a new, empty database use schema.sql instead.
USE teamboard;

ALTER TABLE submissions
  MODIFY status ENUM('submitted','confirmed','rejected') NOT NULL DEFAULT 'submitted',
  ADD task_id INT NULL,
  ADD original_id INT NULL,
  ADD version INT NOT NULL DEFAULT 1,
  ADD reject_reason VARCHAR(300) NULL,
  ADD UNIQUE (original_id, version),
  ADD FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
  ADD FOREIGN KEY (original_id) REFERENCES submissions(id) ON DELETE CASCADE;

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
