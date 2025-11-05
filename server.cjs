const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config({ path: './.env', encoding: 'utf16le' });

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI).then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ['admin', 'employee'], default: 'employee' },
  department: String,
  joiningDate: Date,
});

const User = mongoose.model('User', UserSchema);

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role, department, joiningDate } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ name, email, password: hashedPassword, role, department, joiningDate });
  await user.save();
  res.status(201).json({ message: 'User registered' });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

app.get('/api/users', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const users = await User.find();
  res.json(users);
});

app.post('/api/users', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const { name, email, password, department, joiningDate } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ name, email, password: hashedPassword, department, joiningDate });
  await user.save();
  res.status(201).json(user);
});

app.put('/api/users/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(user);
});

app.delete('/api/users/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
});

const AttendanceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: Date,
  checkIn: Date,
  checkOut: Date,
  status: { type: String, enum: ['present', 'absent', 'late'], default: 'present' },
});

const Attendance = mongoose.model('Attendance', AttendanceSchema);

app.get('/api/attendance', authMiddleware, async (req, res) => {
  const attendance = await Attendance.find({ userId: req.user.id });
  res.json(attendance);
});

app.post('/api/attendance/checkin', authMiddleware, async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const existing = await Attendance.findOne({ userId: req.user.id, date: today });
  if (existing) return res.status(400).json({ message: 'Already checked in' });
  const attendance = new Attendance({ userId: req.user.id, date: today, checkIn: new Date() });
  await attendance.save();
  res.status(201).json(attendance);
});

app.put('/api/attendance/checkout', authMiddleware, async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const attendance = await Attendance.findOne({ userId: req.user.id, date: today });
  if (!attendance) return res.status(404).json({ message: 'Check in first' });
  attendance.checkOut = new Date();
  await attendance.save();
  res.json(attendance);
});

const LeaveSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: String,
  startDate: Date,
  endDate: Date,
  reason: String,
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
});

const Leave = mongoose.model('Leave', LeaveSchema);

app.get('/api/leaves', authMiddleware, async (req, res) => {
  const leaves = await Leave.find({ userId: req.user.id });
  res.json(leaves);
});

app.post('/api/leaves', authMiddleware, async (req, res) => {
  const leave = new Leave({ ...req.body, userId: req.user.id });
  await leave.save();
  res.status(201).json(leave);
});

app.put('/api/leaves/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const leave = await Leave.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(leave);
});

const SalarySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  baseSalary: Number,
  bonus: Number,
  deductions: Number,
  month: String,
  year: Number,
});

const Salary = mongoose.model('Salary', SalarySchema);

app.get('/api/salary', authMiddleware, async (req, res) => {
  const salaries = await Salary.find({ userId: req.user.id });
  res.json(salaries);
});

app.post('/api/salary', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const salary = new Salary(req.body);
  await salary.save();
  res.status(201).json(salary);
});

const ProjectSchema = new mongoose.Schema({
  name: String,
  description: String,
  assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['To-Do', 'In Progress', 'Done'], default: 'To-Do' },
  deadline: Date,
});

const Project = mongoose.model('Project', ProjectSchema);

app.get('/api/projects', authMiddleware, async (req, res) => {
  const projects = await Project.find().populate('assignedTo', 'name email');
  res.json(projects);
});

app.post('/api/projects', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const project = new Project(req.body);
  await project.save();
  res.status(201).json(project);
});

app.put('/api/projects/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(project);
});

app.delete('/api/projects/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  await Project.findByIdAndDelete(req.params.id);
  res.json({ message: 'Project deleted' });
});

const TaskSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  title: String,
  description: String,
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['To-Do', 'In Progress', 'Done'], default: 'To-Do' },
  dueDate: Date,
});

const Task = mongoose.model('Task', TaskSchema);

app.get('/api/tasks', authMiddleware, async (req, res) => {
  const tasks = await Task.find().populate('assignedTo', 'name email');
  res.json(tasks);
});

app.post('/api/tasks', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const task = new Task(req.body);
  await task.save();
  res.status(201).json(task);
});

app.put('/api/tasks/:id', authMiddleware, async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(task);
});

const NoticeSchema = new mongoose.Schema({
  title: String,
  content: String,
  createdAt: { type: Date, default: Date.now },
});

const Notice = mongoose.model('Notice', NoticeSchema);

app.get('/api/notices', authMiddleware, async (req, res) => {
  const notices = await Notice.find().sort({ createdAt: -1 });
  res.json(notices);
});

app.post('/api/notices', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const notice = new Notice(req.body);
  await notice.save();
  res.status(201).json(notice);
});

app.put('/api/notices/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const notice = await Notice.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(notice);
});

app.delete('/api/notices/:id', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  await Notice.findByIdAndDelete(req.params.id);
  res.json({ message: 'Notice deleted' });
});

app.put('/api/auth/change-password', authMiddleware, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user.id);
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  user.password = hashedPassword;
  await user.save();
  res.json({ message: 'Password changed successfully' });
});

app.get('/api/analytics', authMiddleware, async (req, res) => {
  const totalEmployees = await User.countDocuments();
  const totalProjects = await Project.countDocuments();
  const todaysAttendance = await Attendance.countDocuments({ date: { $gte: new Date().toISOString().split('T')[0] } });
  const pendingLeaves = await Leave.countDocuments({ status: 'Pending' });
  res.json({ totalEmployees, totalProjects, todaysAttendance, pendingLeaves });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
