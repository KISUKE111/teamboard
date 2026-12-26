// The same rules as backend/src/services/permissions.js.
// Here they only hide buttons. The backend is what really protects the data.

export function canManageProject(user, project) {
  return user.role === 'admin' || project.owner.id === user.id;
}

export function canDeleteTask(user, task, project) {
  return task.creator.id === user.id || canManageProject(user, project);
}

export function canEditComment(user, comment) {
  return user.role === 'admin' || comment.author.id === user.id;
}

export function canDeleteComment(user, comment, project) {
  return comment.author.id === user.id || canManageProject(user, project);
}
