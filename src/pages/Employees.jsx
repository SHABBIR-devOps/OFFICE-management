import { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '', joiningDate: '' });
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5000/api/users', { headers: { Authorization: token } });
    setEmployees(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (editing) {
      await axios.put(`http://localhost:5000/api/users/${editing}`, form, { headers: { Authorization: token } });
      setEditing(null);
    } else {
      await axios.post('http://localhost:5000/api/users', form, { headers: { Authorization: token } });
    }
    setForm({ name: '', email: '', password: '', department: '', joiningDate: '' });
    fetchEmployees();
  };

  const handleEdit = (emp) => {
    setForm(emp);
    setEditing(emp._id);
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem('token');
    await axios.delete(`http://localhost:5000/api/users/${id}`, { headers: { Authorization: token } });
    fetchEmployees();
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold mb-4">Employee Management</h1>
          <form onSubmit={handleSubmit} className="mb-6 bg-white p-4 rounded shadow">
            <input
              type="text"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full p-2 mb-2 border rounded"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full p-2 mb-2 border rounded"
              required
            />
            {!editing && (
              <input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
                required
              />
            )}
            <input
              type="text"
              placeholder="Department"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full p-2 mb-2 border rounded"
            />
            <input
              type="date"
              value={form.joiningDate}
              onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
              className="w-full p-2 mb-2 border rounded"
            />
            <button type="submit" className="bg-blue-500 text-white p-2 rounded">{editing ? 'Update' : 'Add'} Employee</button>
          </form>
          <table className="w-full bg-white rounded shadow">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2">Name</th>
                <th className="p-2">Email</th>
                <th className="p-2">Department</th>
                <th className="p-2">Joining Date</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id} className="border-t">
                  <td className="p-2">{emp.name}</td>
                  <td className="p-2">{emp.email}</td>
                  <td className="p-2">{emp.department}</td>
                  <td className="p-2">{emp.joiningDate}</td>
                  <td className="p-2">
                    <button onClick={() => handleEdit(emp)} className="bg-yellow-500 text-white p-1 rounded mr-2">Edit</button>
                    <button onClick={() => handleDelete(emp._id)} className="bg-red-500 text-white p-1 rounded">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </main>
      </div>
    </div>
  );
};

export default Employees;
