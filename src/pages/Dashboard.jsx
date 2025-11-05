import { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [salaryData, setSalaryData] = useState([]);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    fetchAttendance();
    fetchAnalytics();
    if (isAdmin) fetchSalaryData();
  }, [isAdmin]);

  const fetchAttendance = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5000/api/attendance', { headers: { Authorization: token } });
    setAttendanceData(res.data);
  };

  const fetchAnalytics = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5000/api/analytics', { headers: { Authorization: token } });
    setAnalytics(res.data);
  };

  const fetchSalaryData = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5000/api/salary', { headers: { Authorization: token } });
    setSalaryData(res.data);
  };

  const chartData = {
    labels: attendanceData.slice(0, 7).map(a => new Date(a.date).toLocaleDateString()),
    datasets: [{
      label: 'Hours Worked',
      data: attendanceData.slice(0, 7).map(a => a.hours || 0),
      backgroundColor: 'rgba(75, 192, 192, 0.6)',
    }],
  };

  const salaryChartData = {
    labels: salaryData.map(s => s.userId.name),
    datasets: [{
      label: 'Net Salary',
      data: salaryData.map(s => s.baseSalary + s.bonus - s.deductions),
      backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
    }],
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Office Management Report', 20, 10);
    doc.autoTable({
      head: [['Metric', 'Value']],
      body: [
        ['Total Employees', analytics.totalEmployees || 0],
        ['Total Projects', analytics.totalProjects || 0],
        ['Today\'s Attendance', analytics.todaysAttendance || 0],
        ['Pending Leave Requests', analytics.pendingLeaves || 0],
      ],
    });
    doc.save('report.pdf');
  };

  const exportToCSV = () => {
    const csv = `Metric,Value\nTotal Employees,${analytics.totalEmployees || 0}\nTotal Projects,${analytics.totalProjects || 0}\nToday's Attendance,${analytics.todaysAttendance || 0}\nPending Leave Requests,${analytics.pendingLeaves || 0}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'report.csv';
    a.click();
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800">Dashboard Overview</h2>
            <p className="text-gray-600 mt-2">Manage your office operations efficiently</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Employees</p>
                  <p className="text-2xl font-bold text-gray-800">{analytics.totalEmployees || 0}</p>
                </div>
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white text-xl">👥</div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Projects</p>
                  <p className="text-2xl font-bold text-gray-800">{analytics.totalProjects || 0}</p>
                </div>
                <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center text-white text-xl">📋</div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Today's Attendance</p>
                  <p className="text-2xl font-bold text-gray-800">{analytics.todaysAttendance || 0}</p>
                </div>
                <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center text-white text-xl">⏰</div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Pending Leave Requests</p>
                  <p className="text-2xl font-bold text-gray-800">{analytics.pendingLeaves || 0}</p>
                </div>
                <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center text-white text-xl">📅</div>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Attendance Report</h3>
              <Bar data={chartData} />
            </div>
            {isAdmin && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Salary Expense Chart</h3>
                <Pie data={salaryChartData} />
              </div>
            )}
          </div>

          {/* Export Buttons */}
          <div className="mb-8">
            <button onClick={exportToPDF} className="bg-red-500 text-white px-4 py-2 rounded mr-4">Export to PDF</button>
            <button onClick={exportToCSV} className="bg-green-500 text-white px-4 py-2 rounded">Export to CSV</button>
          </div>

          {/* Recent Activities */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Activities</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600">New employee John Doe joined the team</p>
                  <p className="text-xs text-gray-400">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Project "Website Redesign" completed</p>
                  <p className="text-xs text-gray-400">1 day ago</p>
                </div>
              </div>
              <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Leave request from Jane Smith pending approval</p>
                  <p className="text-xs text-gray-400">3 days ago</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
