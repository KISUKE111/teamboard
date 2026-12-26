// Functional tests TC-01 to TC-18 from our guide, and TC-19 to TC-37 for our own features.
// They call the real API, so start the server first, then run "npm run test:api".
// The tests run in order and later tests use the data of earlier ones.
// They leave three test users in the database, because the API cannot delete users.

const BASE_URL = `http://localhost:${process.env.PORT}/api`;
const PASSWORD = 'test-password-1';
const runId = Date.now(); // makes the emails new on every run

const emails = {
  owner: `owner-${runId}@example.com`,
  member: `member-${runId}@example.com`,
  outsider: `outsider-${runId}@example.com`,
};
const tokens = {};
const ids = {};

async function callApi(method, path, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(BASE_URL + path, { method, headers, body: JSON.stringify(body) });
  const text = await response.text(); // a 204 answer has no text
  return { status: response.status, data: text ? JSON.parse(text).data : null };
}

// Sends a file: the body is the file itself and the name is in a header.
async function submitFile(token, content, query = '') {
  const fileName = 'report é.txt';
  const response = await fetch(`${BASE_URL}/projects/${ids.project}/submissions${query}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-File-Name': encodeURIComponent(fileName),
      Authorization: `Bearer ${token}`,
    },
    body: content,
  });
  return { status: response.status, data: (await response.json()).data };
}

function register(name, email) {
  return callApi('POST', '/auth/register', { body: { name, email, password: PASSWORD } });
}

function login(email, password) {
  return callApi('POST', '/auth/login', { body: { email, password } });
}

test('TC-01 register with valid data gives 201 and always role user', async () => {
  const body = { name: 'Olivia Owner', email: emails.owner, password: PASSWORD, role: 'admin' };
  const result = await callApi('POST', '/auth/register', { body });
  expect(result.status).toBe(201);
  expect(result.data.role).toBe('user');
  expect(result.data.password).toBeUndefined();
  ids.owner = result.data.id;

  ids.member = (await register('Max Member', emails.member)).data.id;
  ids.outsider = (await register('Otto Outsider', emails.outsider)).data.id;
});

test('TC-02 register with a used email gives 409', async () => {
  expect((await register('Copy', emails.owner)).status).toBe(409);
});

test('TC-03 login with the correct password gives a token', async () => {
  const result = await login(emails.owner, PASSWORD);
  expect(result.status).toBe(200);
  expect(result.data.token).toBeTruthy();
  tokens.owner = result.data.token;

  tokens.member = (await login(emails.member, PASSWORD)).data.token;
  tokens.outsider = (await login(emails.outsider, PASSWORD)).data.token;
  tokens.admin = (await login(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD)).data.token;
});

test('TC-04 login with a wrong password gives 401', async () => {
  expect((await login(emails.owner, 'wrong-password')).status).toBe(401);
});

test('TC-05 a protected route without a token gives 401', async () => {
  expect((await callApi('GET', '/projects')).status).toBe(401);
});

test('TC-06 a new project appears in the list with progress 0', async () => {
  const body = { name: 'Test project', description: 'Made by a test', deadline: '2030-01-31' };
  const created = await callApi('POST', '/projects', { token: tokens.owner, body });
  expect(created.status).toBe(201);
  ids.project = created.data.id;

  const list = await callApi('GET', '/projects?search=Test', { token: tokens.owner });
  const project = list.data.items.find((item) => item.id === ids.project);
  expect(project.deadline).toBe('2030-01-31');
  expect(project.progress).toBe(0);
});

test('TC-07 a non-member who opens a project gets 403', async () => {
  const result = await callApi('GET', `/projects/${ids.project}`, { token: tokens.outsider });
  expect(result.status).toBe(403);
});

test('TC-09 the owner adds a member by email and the member is listed', async () => {
  const path = `/projects/${ids.project}/members`;
  const added = await callApi('POST', path, { token: tokens.owner, body: { email: emails.member } });
  expect(added.status).toBe(201);

  const list = await callApi('GET', path, { token: tokens.member });
  expect(list.data.map((member) => member.id)).toEqual([ids.owner, ids.member]);
});

// After TC-09, because the user must be a member first.
test('TC-08 a member who deletes a project gets 403', async () => {
  const result = await callApi('DELETE', `/projects/${ids.project}`, { token: tokens.member });
  expect(result.status).toBe(403);
});

test('TC-10 adding the same member twice gives 409', async () => {
  const body = { email: emails.member };
  const path = `/projects/${ids.project}/members`;
  expect((await callApi('POST', path, { token: tokens.owner, body })).status).toBe(409);
});

test('TC-11 a task without a title gives 400', async () => {
  const body = { dueDate: '2030-01-10' };
  const path = `/projects/${ids.project}/tasks`;
  expect((await callApi('POST', path, { token: tokens.owner, body })).status).toBe(400);
});

test('TC-12 assigning a task to a non-member gives 400', async () => {
  const body = { title: 'Task', dueDate: '2030-01-10', assigneeId: ids.outsider };
  const path = `/projects/${ids.project}/tasks`;
  expect((await callApi('POST', path, { token: tokens.owner, body })).status).toBe(400);
});

test('TC-13 marking a task done increases the progress', async () => {
  const path = `/projects/${ids.project}/tasks`;
  const first = { title: 'First task', dueDate: '2020-01-10', assigneeId: ids.member };
  const second = { title: 'Second task', dueDate: '2030-01-10' };
  const task = (await callApi('POST', path, { token: tokens.owner, body: first })).data;
  await callApi('POST', path, { token: tokens.owner, body: second });
  ids.task = task.id;
  expect(task.assignee.id).toBe(ids.member);
  expect(task.isOverdue).toBe(true);

  const dashboard = await callApi('GET', '/dashboard', { token: tokens.member });
  expect(dashboard.data).toEqual({ myTasks: 1, overdue: 1, projects: 1 });

  const body = { status: 'done' };
  const updated = await callApi('PUT', `/tasks/${ids.task}`, { token: tokens.member, body });
  expect(updated.data.isOverdue).toBe(false);
  const project = await callApi('GET', `/projects/${ids.project}`, { token: tokens.owner });
  expect(project.data.progress).toBe(50);
});

test('TC-14 filtering by status shows only that status', async () => {
  const path = `/projects/${ids.project}/tasks?status=done`;
  const list = await callApi('GET', path, { token: tokens.member });
  expect(list.data.items.map((task) => task.id)).toEqual([ids.task]);
});

test('TC-15 a user can add, edit and delete their own comment', async () => {
  const path = `/tasks/${ids.task}/comments`;
  const token = tokens.member;
  const added = await callApi('POST', path, { token, body: { content: 'First' } });
  expect(added.status).toBe(201);

  const commentPath = `/comments/${added.data.id}`;
  const edited = await callApi('PUT', commentPath, { token, body: { content: 'Changed' } });
  expect(edited.data.content).toBe('Changed');
  expect((await callApi('DELETE', commentPath, { token })).status).toBe(204);
  expect((await callApi('GET', path, { token })).data).toEqual([]);
});

test('TC-16 editing the comment of another user gives 403', async () => {
  const body = { content: 'From member' };
  const path = `/tasks/${ids.task}/comments`;
  const comment = (await callApi('POST', path, { token: tokens.member, body })).data;
  const result = await callApi('PUT', `/comments/${comment.id}`, {
    token: tokens.owner,
    body: { content: 'Changed by owner' },
  });
  expect(result.status).toBe(403);
});

test('TC-19 a member submits a file and can download the same file', async () => {
  const submitted = await submitFile(tokens.member, 'hello');
  expect(submitted.status).toBe(201);
  expect(submitted.data.status).toBe('submitted');
  expect(submitted.data.fileName).toBe('report é.txt');
  ids.submission = submitted.data.id;

  const response = await fetch(`${BASE_URL}/submissions/${ids.submission}/file`, {
    headers: { Authorization: `Bearer ${tokens.member}` },
  });
  expect(await response.text()).toBe('hello');
});

test('TC-20 a non-member gets 403, an empty file and a file over 5 MB give 400', async () => {
  const path = `/submissions/${ids.submission}/file`;
  expect((await callApi('GET', path, { token: tokens.outsider })).status).toBe(403);
  expect((await submitFile(tokens.outsider, 'hello')).status).toBe(403);
  expect((await submitFile(tokens.member, '')).status).toBe(400);
  expect((await submitFile(tokens.member, 'x'.repeat(5 * 1024 * 1024 + 1))).status).toBe(400);
});

test('TC-21 only an admin can confirm a submission', async () => {
  const path = `/admin/submissions/${ids.submission}/confirm`;
  expect((await callApi('PUT', path, { token: tokens.owner })).status).toBe(403);

  const confirmed = await callApi('PUT', path, { token: tokens.admin });
  expect(confirmed.data.status).toBe('confirmed');
  const list = await callApi('GET', `/projects/${ids.project}/submissions`, { token: tokens.member });
  expect(list.data[0].status).toBe('confirmed');
});

test('TC-22 a member sets the task progress of today, the second value replaces the first', async () => {
  const path = `/tasks/${ids.task}/progress`;
  const token = tokens.member;
  await callApi('PUT', path, { token, body: { percent: 40 } });
  const saved = await callApi('PUT', path, { token, body: { percent: 60 } });
  expect(saved.data.length).toBe(1);
  expect(saved.data[0].percent).toBe(60);
  expect((await callApi('GET', `/tasks/${ids.task}`, { token })).data.progress).toBe(60);

  expect((await callApi('PUT', path, { token, body: { percent: 101 } })).status).toBe(400);
  const outsider = { token: tokens.outsider, body: { percent: 10 } };
  expect((await callApi('PUT', path, outsider)).status).toBe(403);
});

test('TC-23 a rejected file needs a reason, and the member sees it', async () => {
  ids.rejected = (await submitFile(tokens.member, 'first try', `?taskId=${ids.task}`)).data.id;
  const path = `/admin/submissions/${ids.rejected}/reject`;
  expect((await callApi('PUT', path, { token: tokens.admin, body: {} })).status).toBe(400);

  const body = { reason: 'Page 2 is missing' };
  expect((await callApi('PUT', path, { token: tokens.admin, body })).status).toBe(200);
  expect((await callApi('PUT', path, { token: tokens.admin, body })).status).toBe(409);

  const listPath = `/projects/${ids.project}/submissions?taskId=${ids.task}`;
  const list = await callApi('GET', listPath, { token: tokens.member });
  expect(list.data.length).toBe(1);
  expect(list.data[0].rejectReason).toBe('Page 2 is missing');
});

test('TC-24 a new version keeps the task and gets number 2', async () => {
  const query = `?originalId=${ids.rejected}`;
  const version = await submitFile(tokens.member, 'second try', query);
  expect(version.status).toBe(201);
  expect(version.data.version).toBe(2);
  expect(version.data.status).toBe('submitted');
  expect(version.data.task.id).toBe(ids.task);
  expect((await submitFile(tokens.owner, 'not my file', query)).status).toBe(403);
});

test('TC-25 a file cannot be linked to a task that is not in the project', async () => {
  expect((await submitFile(tokens.member, 'hello', '?taskId=999999')).status).toBe(400);
});

test('TC-26 labels are saved, listed and used as a filter', async () => {
  const token = tokens.member;
  const body = { labels: ['Bug', 'design'] };
  const task = (await callApi('PUT', `/tasks/${ids.task}`, { token, body })).data;
  expect(task.labels.map((label) => label.name).sort()).toEqual(['bug', 'design']);

  const labels = await callApi('GET', `/projects/${ids.project}/labels`, { token });
  expect(labels.data.map((label) => label.name)).toEqual(['bug', 'design']);
  const path = `/projects/${ids.project}/tasks?labelId=${labels.data[0].id}`;
  expect((await callApi('GET', path, { token })).data.total).toBe(1);
});

test('TC-27 tasks can be sorted by priority and filtered by assignee', async () => {
  const path = `/projects/${ids.project}/tasks`;
  const token = tokens.owner;
  const body = { title: 'Urgent', dueDate: '2031-01-01', priority: 'high', assigneeId: ids.member };
  await callApi('POST', path, { token, body });
  const sorted = await callApi('GET', `${path}?sort=priority`, { token });
  expect(sorted.data.items[0].title).toBe('Urgent');
  const filtered = await callApi('GET', `${path}?assigneeId=${ids.member}`, { token });
  expect(filtered.data.total).toBe(2);
  expect((await callApi('GET', `${path}?sort=color`, { token })).status).toBe(400);
});

test('TC-28 a list returns only as many rows as we ask for, and the total', async () => {
  const path = `/projects/${ids.project}/tasks?limit=1`;
  const list = await callApi('GET', path, { token: tokens.owner });
  expect(list.data.items.length).toBe(1);
  expect(list.data.total).toBe(3);
});

test('TC-29 "My tasks" shows only my unfinished tasks', async () => {
  const list = await callApi('GET', '/dashboard/tasks', { token: tokens.member });
  expect(list.data.items.map((task) => task.title)).toEqual(['Urgent']);
  expect(list.data.items[0].project.name).toBe('Test project');
});

test('TC-30 checklist: add, tick and delete an item', async () => {
  const path = `/tasks/${ids.task}/checklist`;
  const token = tokens.member;
  const item = (await callApi('POST', path, { token, body: { title: 'Draw it' } })).data;
  const itemPath = `/checklist/${item.id}`;
  expect((await callApi('PUT', itemPath, { token, body: { isDone: true } })).data.isDone).toBe(true);
  const task = await callApi('GET', `/tasks/${ids.task}`, { token });
  expect(task.data.checklist).toEqual({ done: 1, total: 1 });

  expect((await callApi('DELETE', itemPath, { token: tokens.outsider })).status).toBe(403);
  expect((await callApi('DELETE', itemPath, { token })).status).toBe(204);
});

test('TC-31 a pinned project is first in my list, but not for others', async () => {
  const token = tokens.owner;
  const body = { name: 'Earlier deadline', deadline: '2029-01-01' };
  const other = (await callApi('POST', '/projects', { token, body })).data;
  const firstId = async () => (await callApi('GET', '/projects', { token })).data.items[0].id;
  expect(await firstId()).toBe(other.id);

  const pinPath = `/projects/${ids.project}/pin`;
  expect((await callApi('PUT', pinPath, { token })).status).toBe(204);
  expect(await firstId()).toBe(ids.project);
  const forMember = await callApi('GET', `/projects/${ids.project}`, { token: tokens.member });
  expect(forMember.data.isPinned).toBe(false);

  expect((await callApi('DELETE', pinPath, { token })).status).toBe(204);
  expect(await firstId()).toBe(other.id);
  await callApi('DELETE', `/projects/${other.id}`, { token });
});

test('TC-32 the workload and the chart numbers are correct', async () => {
  const token = tokens.member;
  const workload = await callApi('GET', `/projects/${ids.project}/workload`, { token });
  const mine = workload.data.find((row) => row.member.id === ids.member);
  expect(mine.open).toBe(1);
  expect(mine.overdue).toBe(0);
  const project = await callApi('GET', `/projects/${ids.project}`, { token });
  expect(project.data.statusCounts).toEqual({ todo: 2, in_progress: 0, done: 1 });
});

test('TC-33 the history shows who did what', async () => {
  const path = `/projects/${ids.project}/activity`;
  const history = await callApi('GET', path, { token: tokens.owner });
  const line = history.data.find((entry) => entry.message === 'moved "First task" to Done');
  expect(line.user.name).toBe('Max Member');
  expect((await callApi('GET', path, { token: tokens.outsider })).status).toBe(403);
});

test('TC-34 a user can change their name, and their password only with the old one', async () => {
  const token = tokens.member;
  const wrong = { name: 'Maxim', currentPassword: 'wrong', newPassword: 'new-password-1' };
  expect((await callApi('PUT', '/auth/me', { token, body: wrong })).status).toBe(400);

  const correct = { ...wrong, currentPassword: PASSWORD };
  const result = await callApi('PUT', '/auth/me', { token, body: correct });
  expect(result.data.name).toBe('Maxim');
  expect((await login(emails.member, PASSWORD)).status).toBe(401);
  expect((await login(emails.member, 'new-password-1')).status).toBe(200);
});

test('TC-35 only an admin can delete a file, and all its versions go too', async () => {
  const first = (await submitFile(tokens.member, 'version 1')).data;
  const second = (await submitFile(tokens.member, 'version 2', `?originalId=${first.id}`)).data;
  const path = `/admin/submissions/${second.id}`;
  expect((await callApi('DELETE', path, { token: tokens.member })).status).toBe(403);
  expect((await callApi('DELETE', path, { token: tokens.admin })).status).toBe(204);

  const listPath = `/projects/${ids.project}/submissions`;
  const list = (await callApi('GET', listPath, { token: tokens.member })).data;
  expect(list.some((file) => file.id === first.id || file.id === second.id)).toBe(false);
  expect((await callApi('DELETE', path, { token: tokens.admin })).status).toBe(404);
});

test('Business rule: the owner cannot be removed, a removed member loses their tasks', async () => {
  const path = `/projects/${ids.project}/members`;
  const token = tokens.owner;
  expect((await callApi('DELETE', `${path}/${ids.owner}`, { token })).status).toBe(400);
  expect((await callApi('DELETE', `${path}/${ids.member}`, { token })).status).toBe(204);
  expect((await callApi('GET', `/tasks/${ids.task}`, { token })).data.assignee).toBeNull();
});

test('TC-17 a blocked user gets 403 with an old token and on login', async () => {
  const path = `/admin/users/${ids.outsider}/status`;
  const body = { status: 'blocked' };
  expect((await callApi('PUT', path, { token: tokens.owner, body })).status).toBe(403);
  expect((await callApi('PUT', path, { token: tokens.admin, body })).status).toBe(200);
  expect((await callApi('GET', '/projects', { token: tokens.outsider })).status).toBe(403);
  expect((await login(emails.outsider, PASSWORD)).status).toBe(403);
});

test('TC-36 an admin cannot be blocked', async () => {
  const search = encodeURIComponent(process.env.ADMIN_EMAIL);
  const list = await callApi('GET', `/admin/users?search=${search}`, { token: tokens.admin });
  const path = `/admin/users/${list.data.users[0].id}/status`;
  const body = { status: 'blocked' };
  expect((await callApi('PUT', path, { token: tokens.admin, body })).status).toBe(403);
});

// We do not make a real test admin, because that account would stay in the database.
test('TC-37 only an admin can make admins, and a blocked user cannot become one', async () => {
  const path = `/admin/users/${ids.outsider}/make-admin`;
  expect((await callApi('PUT', path, { token: tokens.owner })).status).toBe(403);
  expect((await callApi('PUT', path, { token: tokens.admin })).status).toBe(400);
});

test('TC-18 deleting a project removes its tasks and files', async () => {
  const token = tokens.owner;
  expect((await callApi('DELETE', `/projects/${ids.project}`, { token })).status).toBe(204);
  expect((await callApi('GET', `/tasks/${ids.task}`, { token })).status).toBe(404);
  const filePath = `/submissions/${ids.submission}/file`;
  expect((await callApi('GET', filePath, { token })).status).toBe(404);
});
