import { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

const Leaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState({ type: 'Sick', startDate: '', endDate: '', reason: '' });
  const [editing, setEditing] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5000/api/leaves', { headers: { Authorization: token } });
    setLeaves(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (editing) {
      await axios.put(`http://localhost:5000/api/leaves/${editing}`, form, { headers: { Authorization: token } });
      setEditing(null);
    } else {
      await axios.post('http://localhost:5000/api/leaves', form, { headers: { Authorization: token } });
    }
    setForm({ type: 'Sick', startDate: '', endDate: '', reason: '' });
    fetchLeaves();
  };

  const handleApprove = async (id) => {
    const token = localStorage.getItem('token');
    await axios.put(`http://localhost:5000/api/leaves/${id}`, { status: 'Approved' }, { headers: { Authorization: token } });
    fetchLeaves();
  };

  const handleReject = async (id) => {
    const token = localStorage.getItem('token');
    await axios.put(`http://localhost:5000/api/leaves/${id}`, { status: 'Rejected' }, { headers: { Authorization: token } });
    fetchLeaves();
  };

  const handleEdit = (leave) => {
    setForm(leave);
    setEditing(leave._id);
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem('token');
    await axios.delete(`http://localhost:5000/api/leaves/${id}`, { headers: { Authorization: token } });
    fetchLeaves();
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold mb-4">Leave Management</h1>
          {!isAdmin && (
            <form onSubmit={handleSubmit} className="mb-6 bg-white p-4 rounded shadow">
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
              >
                <option value="Sick">Sick Leave</option>
                <option value="Casual">Casual Leave</option>
                <option value="Annual">Annual Leave</option>
              </select>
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
              <textarea
                placeholder="Reason"
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
                required
              />
              <button type="submit" className="bg-blue-500 text-white p-2 rounded">{editing ? 'Update' : 'Apply'} Leave</button>
            </form>
          )}
          <table className="w-full bg-white rounded shadow">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2">Type</th>
                <th className="p-2">Start Date</th>
                <th className="p-2">End Date</th>
                <th className="p-2">Reason</th>
                <th className="p-2">Status</th>
                {isAdmin && <th className="p-2">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {leaves.map((leave) => (
                <tr key={leave._id} className="border-t">
                  <td className="p-2">{leave.type}</td>
                  <td className="p-2">{leave.startDate}</td>
                  <td className="p-2">{leave.endDate}</td>
                  <td className="p-2">{leave.reason}</td>
                  <td className="p-2">{leave.status}</td>
                  {isAdmin && (
                    <td className="p-2">
                      {leave.status === 'Pending' && (
                        <>
                          <button onClick={() => handleApprove(leave._id)} className="bg-green-500 text-white p-1 rounded mr-2">Approve</button>
                          <button onClick={() => handleReject(leave._id)} className="bg-red-500 text-white p-1 rounded mr-2">Reject</button>
                        </>
                      )}
                      <button onClick={() => handleEdit(leave)} className="bg-yellow-500 text-white p-1 rounded mr-2">Edit</button>
                      <button onClick={() => handleDelete(leave._id)} className="bg-red-500 text-white p-1 rounded">Delete</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </main>
      </div>
    </div>
  );
};

export default Leaves;
