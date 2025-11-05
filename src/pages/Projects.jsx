import { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', startDate: '', endDate: '', assignedEmployees: [] });
  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', status: 'To-Do', projectId: '' });
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    fetchProjects();
    fetchUsers();
  }, []);

  const fetchProjects = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5000/api/projects', { headers: { Authorization: token } });
    setProjects(res.data);
  };

  const fetchUsers = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5000/api/users', { headers: { Authorization: token } });
    setUsers(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (editing) {
      await axios.put(`http://localhost:5000/api/projects/${editing}`, form, { headers: { Authorization: token } });
      setEditing(null);
    } else {
      await axios.post('http://localhost:5000/api/projects', form, { headers: { Authorization: token } });
    }
    setForm({ name: '', description: '', startDate: '', endDate: '', assignedEmployees: [] });
    fetchProjects();
  };

  const handleEdit = (project) => {
    setForm(project);
    setEditing(project._id);
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem('token');
    await axios.delete(`http://localhost:5000/api/projects/${id}`, { headers: { Authorization: token } });
    fetchProjects();
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    await axios.post('http://localhost:5000/api/tasks', taskForm, { headers: { Authorization: token } });
    setTaskForm({ title: '', description: '', status: 'To-Do', projectId: '' });
    fetchTasks(taskForm.projectId);
  };

  const fetchTasks = async (projectId) => {
    const token = localStorage.getItem('token');
    const res = await axios.get(`http://localhost:5000/api/tasks?projectId=${projectId}`, { headers: { Authorization: token } });
    setTasks(res.data);
  };

  const updateTaskStatus = async (taskId, status) => {
    const token = localStorage.getItem('token');
    await axios.put(`http://localhost:5000/api/tasks/${taskId}`, { status }, { headers: { Authorization: token } });
    fetchTasks(taskForm.projectId);
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold mb-4">Project / Task Management</h1>
          {isAdmin && (
            <form onSubmit={handleSubmit} className="mb-6 bg-white p-4 rounded shadow">
              <input
                type="text"
                placeholder="Project Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
                required
              />
              <textarea
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
                required
              />
              <input
                type="date"
                placeholder="Start Date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
                required
              />
              <input
                type="date"
                placeholder="End Date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
                required
              />
              <select
                multiple
                value={form.assignedEmployees}
                onChange={(e) => setForm({ ...form, assignedEmployees: Array.from(e.target.selectedOptions, option => option.value) })}
                className="w-full p-2 mb-2 border rounded"
              >
                {users.map((u) => (
                  <option key={u._id} value={u._id}>{u.name}</option>
                ))}
              </select>
              <button type="submit" className="bg-blue-500 text-white p-2 rounded">{editing ? 'Update' : 'Add'} Project</button>
            </form>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((project) => (
              <div key={project._id} className="bg-white p-4 rounded shadow">
                <h2 className="text-xl font-bold">{project.name}</h2>
                <p>{project.description}</p>
                <p>Start: {project.startDate}</p>
                <p>End: {project.endDate}</p>
                <p>Assigned: {project.assignedEmployees?.map(id => users.find(u => u._id === id)?.name).join(', ')}</p>
                {isAdmin && (
                  <div className="mt-2">
                    <button onClick={() => handleEdit(project)} className="bg-yellow-500 text-white p-1 rounded mr-2">Edit</button>
                    <button onClick={() => handleDelete(project._id)} className="bg-red-500 text-white p-1 rounded mr-2">Delete</button>
                    <button onClick={() => { setTaskForm({ ...taskForm, projectId: project._id }); fetchTasks(project._id); }} className="bg-green-500 text-white p-1 rounded">Manage Tasks</button>
                  </div>
                )}
                {taskForm.projectId === project._id && (
                  <div className="mt-4">
                    <form onSubmit={handleTaskSubmit} className="mb-4">
                      <input
                        type="text"
                        placeholder="Task Title"
                        value={taskForm.title}
                        onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                        className="w-full p-2 mb-2 border rounded"
                        required
                      />
                      <textarea
                        placeholder="Task Description"
                        value={taskForm.description}
                        onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                        className="w-full p-2 mb-2 border rounded"
                        required
                      />
                      <select
                        value={taskForm.status}
                        onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                        className="w-full p-2 mb-2 border rounded"
                      >
                        <option value="To-Do">To-Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Done">Done</option>
                      </select>
                      <button type="submit" className="bg-blue-500 text-white p-2 rounded">Add Task</button>
                    </form>
                    <ul>
                      {tasks.map((task) => (
                        <li key={task._id} className="mb-2">
                          <h3>{task.title}</h3>
                          <p>{task.description}</p>
                          <select
                            value={task.status}
                            onChange={(e) => updateTaskStatus(task._id, e.target.value)}
                            className="p-1 border rounded"
                          >
                            <option value="To-Do">To-Do</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Done">Done</option>
                          </select>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Projects;
