// Loads every model and describes how the tables are connected.
const User = require('./User');
const Project = require('./Project');
const ProjectMember = require('./ProjectMember');
const Task = require('./Task');
const Comment = require('./Comment');
const Submission = require('./Submission');
const TaskProgress = require('./TaskProgress');
const Label = require('./Label');
const TaskLabel = require('./TaskLabel');
const ChecklistItem = require('./ChecklistItem');
const PinnedProject = require('./PinnedProject');
const Activity = require('./Activity');

// A user owns many projects. A project has one owner.
User.hasMany(Project, { foreignKey: 'ownerId', as: 'ownedProjects' });
Project.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// Users and projects are many-to-many. ProjectMember sits between them.
Project.hasMany(ProjectMember, { foreignKey: 'projectId', as: 'memberships' });
ProjectMember.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
User.hasMany(ProjectMember, { foreignKey: 'userId', as: 'memberships' });
ProjectMember.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// A project has many tasks.
Project.hasMany(Task, { foreignKey: 'projectId', as: 'tasks' });
Task.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

// A task points to users twice: who does it and who created it.
User.hasMany(Task, { foreignKey: 'assigneeId', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assigneeId', as: 'assignee' });
User.hasMany(Task, { foreignKey: 'createdBy', as: 'createdTasks' });
Task.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

// A task has many comments. A comment has one author.
Task.hasMany(Comment, { foreignKey: 'taskId', as: 'comments' });
Comment.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });
User.hasMany(Comment, { foreignKey: 'userId', as: 'comments' });
Comment.belongsTo(User, { foreignKey: 'userId', as: 'author' });

// A project has many submitted files. Each file comes from one member.
Project.hasMany(Submission, { foreignKey: 'projectId', as: 'submissions' });
Submission.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
User.hasMany(Submission, { foreignKey: 'userId', as: 'submissions' });
Submission.belongsTo(User, { foreignKey: 'userId', as: 'member' });

// A task has one progress entry per day.
Task.hasMany(TaskProgress, { foreignKey: 'taskId', as: 'progressEntries' });
TaskProgress.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });
User.hasMany(TaskProgress, { foreignKey: 'userId', as: 'progressEntries' });
TaskProgress.belongsTo(User, { foreignKey: 'userId', as: 'member' });

// A file can belong to one task.
Task.hasMany(Submission, { foreignKey: 'taskId', as: 'submissions' });
Submission.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });

// Tasks and labels are many-to-many. TaskLabel sits between them.
Project.hasMany(Label, { foreignKey: 'projectId', as: 'labels' });
Label.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
Task.hasMany(TaskLabel, { foreignKey: 'taskId', as: 'taskLabels' });
TaskLabel.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });
Label.hasMany(TaskLabel, { foreignKey: 'labelId', as: 'taskLabels' });
TaskLabel.belongsTo(Label, { foreignKey: 'labelId', as: 'label' });

// A task has many checklist items.
Task.hasMany(ChecklistItem, { foreignKey: 'taskId', as: 'checklistItems' });
ChecklistItem.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });

// Users and pinned projects are many-to-many too.
User.hasMany(PinnedProject, { foreignKey: 'userId', as: 'pinnedProjects' });
PinnedProject.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Project.hasMany(PinnedProject, { foreignKey: 'projectId', as: 'pins' });
PinnedProject.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

// A project has a history. Each line was caused by one user.
Project.hasMany(Activity, { foreignKey: 'projectId', as: 'activities' });
Activity.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
User.hasMany(Activity, { foreignKey: 'userId', as: 'activities' });
Activity.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = {
  User,
  Project,
  ProjectMember,
  Task,
  Comment,
  Submission,
  TaskProgress,
  Label,
  TaskLabel,
  ChecklistItem,
  PinnedProject,
  Activity,
};
