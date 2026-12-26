const express = require('express');
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const commentRoutes = require('./routes/commentRoutes');
const checklistRoutes = require('./routes/checklistRoutes');
const submissionRoutes = require('./routes/submissionRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { requireAuth, requireAdmin } = require('./middleware/auth');
const { handleNotFound, handleErrors } = require('./middleware/errors');

const app = express();

app.use(express.json());
// Without a body, Express 5 leaves req.body undefined. An empty object is easier to check.
app.use((req, res, next) => {
  req.body = req.body || {};
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', requireAuth, projectRoutes);
app.use('/api/tasks', requireAuth, taskRoutes);
app.use('/api/comments', requireAuth, commentRoutes);
app.use('/api/checklist', requireAuth, checklistRoutes);
app.use('/api/submissions', requireAuth, submissionRoutes);
app.use('/api/dashboard', requireAuth, dashboardRoutes);
app.use('/api/admin', requireAuth, requireAdmin, adminRoutes);

// These two must be last. Express 5 sends errors from async functions to handleErrors.
app.use(handleNotFound);
app.use(handleErrors);

module.exports = app;
