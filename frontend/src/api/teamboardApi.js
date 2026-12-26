// One function for every route in our API table.
import client from './client.js';

export const register = (values) => client.post('/auth/register', values);
export const login = (values) => client.post('/auth/login', values);
export const logout = () => client.post('/auth/logout');
export const updateProfile = (values) => client.put('/auth/me', values);

// Axios leaves out params that are undefined.
export const getProjects = (filters) => client.get('/projects', { params: filters });
export const createProject = (values) => client.post('/projects', values);
export const getProject = (id) => client.get(`/projects/${id}`);
export const updateProject = (id, values) => client.put(`/projects/${id}`, values);
export const deleteProject = (id) => client.delete(`/projects/${id}`);

export const pinProject = (id) => client.put(`/projects/${id}/pin`);
export const unpinProject = (id) => client.delete(`/projects/${id}/pin`);
export const getWorkload = (projectId) => client.get(`/projects/${projectId}/workload`);
export const getActivity = (projectId) => client.get(`/projects/${projectId}/activity`);
export const getLabels = (projectId) => client.get(`/projects/${projectId}/labels`);

export const getMembers = (projectId) => client.get(`/projects/${projectId}/members`);
export const addMember = (projectId, email) =>
  client.post(`/projects/${projectId}/members`, { email });
export const removeMember = (projectId, userId) =>
  client.delete(`/projects/${projectId}/members/${userId}`);

export const getTasks = (projectId, filters) =>
  client.get(`/projects/${projectId}/tasks`, { params: filters });
export const getMyTasks = (limit) => client.get('/dashboard/tasks', { params: { limit } });
export const createTask = (projectId, values) =>
  client.post(`/projects/${projectId}/tasks`, values);
export const getTask = (id) => client.get(`/tasks/${id}`);
export const updateTask = (id, values) => client.put(`/tasks/${id}`, values);
export const deleteTask = (id) => client.delete(`/tasks/${id}`);

export const getComments = (taskId) => client.get(`/tasks/${taskId}/comments`);
export const createComment = (taskId, content) =>
  client.post(`/tasks/${taskId}/comments`, { content });
export const updateComment = (id, content) => client.put(`/comments/${id}`, { content });
export const deleteComment = (id) => client.delete(`/comments/${id}`);

export const getChecklist = (taskId) => client.get(`/tasks/${taskId}/checklist`);
export const createChecklistItem = (taskId, title) =>
  client.post(`/tasks/${taskId}/checklist`, { title });
export const updateChecklistItem = (id, isDone) => client.put(`/checklist/${id}`, { isDone });
export const deleteChecklistItem = (id) => client.delete(`/checklist/${id}`);

export const getTaskProgress = (taskId) => client.get(`/tasks/${taskId}/progress`);
export const setTaskProgress = (taskId, percent) =>
  client.put(`/tasks/${taskId}/progress`, { percent });

export const getSubmissions = (projectId, taskId) =>
  client.get(`/projects/${projectId}/submissions`, { params: { taskId } });
// "target" can have a taskId (link the file) or an originalId (a new version of that file).
export const submitFile = (projectId, file, target) =>
  client.post(`/projects/${projectId}/submissions`, file, {
    params: target,
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-File-Name': encodeURIComponent(file.name),
    },
  });
export const downloadFile = (submissionId) =>
  client.get(`/submissions/${submissionId}/file`, { responseType: 'blob' });
export const makeAdmin = (id) => client.put(`/admin/users/${id}/make-admin`);
export const getAllSubmissions = () => client.get('/admin/submissions');
export const confirmSubmission = (id) => client.put(`/admin/submissions/${id}/confirm`);
export const deleteSubmission = (id) => client.delete(`/admin/submissions/${id}`);
export const rejectSubmission = (id, reason) =>
  client.put(`/admin/submissions/${id}/reject`, { reason });

export const getDashboard = () => client.get('/dashboard');
export const getUsers = (search) => client.get('/admin/users', { params: { search } });
export const setUserStatus = (id, status) => client.put(`/admin/users/${id}/status`, { status });
