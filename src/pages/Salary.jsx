import { useState, useEffect } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

const Salary = () => {
  const [salaries, setSalaries] = useState([]);
  const [form, setForm] = useState({ userId: '', baseSalary: '', bonus: '', deductions: '' });
  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    }
    fetchSalaries();
  }, []);

  const fetchUsers = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5000/api/users', { headers: { Authorization: token } });
    setUsers(res.data);
  };

  const fetchSalaries = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5000/api/salary', { headers: { Authorization: token } });
    setSalaries(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (editing) {
      await axios.put(`http://localhost:5000/api/salary/${editing}`, form, { headers: { Authorization: token } });
      setEditing(null);
    } else {
      await axios.post('http://localhost:5000/api/salary', form, { headers: { Authorization: token } });
    }
    setForm({ userId: '', baseSalary: '', bonus: '', deductions: '' });
    fetchSalaries();
  };

  const handleEdit = (salary) => {
    setForm(salary);
    setEditing(salary._id);
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem('token');
    await axios.delete(`http://localhost:5000/api/salary/${id}`, { headers: { Authorization: token } });
    fetchSalaries();
  };

  const generatePayslip = async (salary) => {
    const payslipElement = document.getElementById(`payslip-${salary._id}`);
    const canvas = await html2canvas(payslipElement);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF();
    pdf.addImage(imgData, 'PNG', 0, 0);
    pdf.save(`payslip-${salary.userId.name}.pdf`);
  };

  const netSalary = (base, bonus, deductions) => parseFloat(base) + parseFloat(bonus) - parseFloat(deductions);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold mb-4">Salary / Payroll Management</h1>
          {isAdmin && (
            <form onSubmit={handleSubmit} className="mb-6 bg-white p-4 rounded shadow">
              <select
                value={form.userId}
                onChange={(e) => setForm({ ...form, userId: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
                required
              >
                <option value="">Select Employee</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>{u.name}</option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Base Salary"
                value={form.baseSalary}
                onChange={(e) => setForm({ ...form, baseSalary: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
                required
              />
              <input
                type="number"
                placeholder="Bonus"
                value={form.bonus}
                onChange={(e) => setForm({ ...form, bonus: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
              />
              <input
                type="number"
                placeholder="Deductions"
                value={form.deductions}
                onChange={(e) => setForm({ ...form, deductions: e.target.value })}
                className="w-full p-2 mb-2 border rounded"
              />
              <button type="submit" className="bg-blue-500 text-white p-2 rounded">{editing ? 'Update' : 'Add'} Salary</button>
            </form>
          )}
          <table className="w-full bg-white rounded shadow">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2">Employee</th>
                <th className="p-2">Base Salary</th>
                <th className="p-2">Bonus</th>
                <th className="p-2">Deductions</th>
                <th className="p-2">Net Salary</th>
                {isAdmin && <th className="p-2">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {salaries.map((salary) => (
                <tr key={salary._id} className="border-t">
                  <td className="p-2">{salary.userId?.name || 'N/A'}</td>
                  <td className="p-2">{salary.baseSalary}</td>
                  <td className="p-2">{salary.bonus}</td>
                  <td className="p-2">{salary.deductions}</td>
                  <td className="p-2">{netSalary(salary.baseSalary, salary.bonus, salary.deductions)}</td>
                  {isAdmin && (
                    <td className="p-2">
                      <button onClick={() => handleEdit(salary)} className="bg-yellow-500 text-white p-1 rounded mr-2">Edit</button>
                      <button onClick={() => handleDelete(salary._id)} className="bg-red-500 text-white p-1 rounded mr-2">Delete</button>
                      <button onClick={() => generatePayslip(salary)} className="bg-green-500 text-white p-1 rounded">Download Payslip</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {salaries.map((salary) => (
            <div key={salary._id} id={`payslip-${salary._id}`} className="hidden">
              <h2>Payslip for {salary.userId?.name}</h2>
              <p>Base Salary: {salary.baseSalary}</p>
              <p>Bonus: {salary.bonus}</p>
              <p>Deductions: {salary.deductions}</p>
              <p>Net Salary: {netSalary(salary.baseSalary, salary.bonus, salary.deductions)}</p>
            </div>
          ))}
        </main>
      </div>
    </div>
  );
};

export default Salary;
