import { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

const Notices = () => {
  const [notices, setNotices] = useState([]);
  const [form, setForm] = useState({ title: '', content: '' });
  const [editing, setEditing] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5000/api/notices', { headers: { Authorization: token } });
    setNotices(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (editing) {
      await axios.put(`http://localhost:5000/api/notices/${editing}`, form, { headers: { Authorization: token } });
      setEditing(null);
    } else {
      await axios.post('http://localhost:5000/api/notices', form, { headers: { Authorization: token } });
    }
    setForm({ title: '', content: '' });
    fetchNotices();
  };

  const handleEdit = (notice) => {
    setForm(notice);
    setEditing(notice._id);
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem('token');
    await axios.delete(`http://localhost:5000/api/notices/${id}`, { headers: { Authorization: token } });
    fetchNotices();
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold mb-4">Notice Board</h1>
          {isAdmin && (
            <form onSubmit={handleSubmit} className="mb-6 bg-white p-4 rounded shadow">
              <input
                type="text"
                placeholder="Notice Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
                required
              />
              <textarea
                placeholder="Notice Content"
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
                required
              />
              <button type="submit" className="bg-blue-500 text-white p-2 rounded">{editing ? 'Update' : 'Post'} Notice</button>
            </form>
          )}
          <div className="space-y-4">
            {notices.map((notice) => (
              <div key={notice._id} className="bg-white p-4 rounded shadow">
                <h2 className="text-xl font-bold">{notice.title}</h2>
                <p>{notice.content}</p>
                <p className="text-sm text-gray-500">Posted on: {new Date(notice.createdAt).toLocaleDateString()}</p>
                {isAdmin && (
                  <div className="mt-2">
                    <button onClick={() => handleEdit(notice)} className="bg-yellow-500 text-white p-1 rounded mr-2">Edit</button>
                    <button onClick={() => handleDelete(notice._id)} className="bg-red-500 text-white p-1 rounded">Delete</button>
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

export default Notices;
