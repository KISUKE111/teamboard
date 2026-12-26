// Small yes/no questions about who may do what.
// We already know the user can open the project before we ask these.

function isAdmin(user) {
  return user.role === 'admin';
}

// Edit or delete a project, and manage its members.
function canManageProject(user, project) {
  return isAdmin(user) || project.ownerId === user.id;
}

function canDeleteTask(user, task, project) {
  return task.createdBy === user.id || canManageProject(user, project);
}

// The project owner cannot edit other people's comments, only delete them.
function canEditComment(user, comment) {
  return isAdmin(user) || comment.userId === user.id;
}

function canDeleteComment(user, comment, project) {
  return comment.userId === user.id || canManageProject(user, project);
}

module.exports = { isAdmin, canManageProject, canDeleteTask, canEditComment, canDeleteComment };
