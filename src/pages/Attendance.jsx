import { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [checkInTime, setCheckInTime] = useState('');
  const [checkOutTime, setCheckOutTime] = useState('');
  const [isCheckedIn, setIsCheckedIn] = useState(false);

  useEffect(() => {
    fetchAttendance();
    checkTodayStatus();
  }, []);

  const fetchAttendance = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5000/api/attendance', { headers: { Authorization: token } });
    setAttendance(res.data);
  };

  const checkTodayStatus = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get('http://localhost:5000/api/attendance/today', { headers: { Authorization: token } });
    if (res.data) {
      setIsCheckedIn(true);
      setCheckInTime(res.data.checkIn);
      setCheckOutTime(res.data.checkOut || '');
    }
  };

  const handleCheckIn = async () => {
    const token = localStorage.getItem('token');
    await axios.post('http://localhost:5000/api/attendance/checkin', {}, { headers: { Authorization: token } });
    setIsCheckedIn(true);
    setCheckInTime(new Date().toLocaleTimeString());
    fetchAttendance();
  };

  const handleCheckOut = async () => {
    const token = localStorage.getItem('token');
    await axios.post('http://localhost:5000/api/attendance/checkout', {}, { headers: { Authorization: token } });
    setCheckOutTime(new Date().toLocaleTimeString());
    fetchAttendance();
  };

  const chartData = {
    labels: attendance.slice(-7).map(a => new Date(a.date).toLocaleDateString()),
    datasets: [{
      label: 'Hours Worked',
      data: attendance.slice(-7).map(a => a.hours || 0),
      backgroundColor: 'rgba(75, 192, 192, 0.6)',
    }],
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold mb-4">Attendance Management</h1>
          <div className="mb-6">
            <h2 className="text-xl mb-2">Today's Attendance</h2>
            <p>Check-in: {checkInTime || 'Not checked in'}</p>
            <p>Check-out: {checkOutTime || 'Not checked out'}</p>
            {!isCheckedIn ? (
              <button onClick={handleCheckIn} className="bg-green-500 text-white p-2 rounded mr-2">Check In</button>
            ) : !checkOutTime ? (
              <button onClick={handleCheckOut} className="bg-red-500 text-white p-2 rounded">Check Out</button>
            ) : (
              <p>Attendance completed for today</p>
            )}
          </div>
          <div className="mb-6">
            <h2 className="text-xl mb-2">Weekly Attendance Chart</h2>
            <Bar data={chartData} />
          </div>
          <table className="w-full bg-white rounded shadow">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2">Date</th>
                <th className="p-2">Check In</th>
                <th className="p-2">Check Out</th>
                <th className="p-2">Hours</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((att) => (
                <tr key={att._id} className="border-t">
                  <td className="p-2">{new Date(att.date).toLocaleDateString()}</td>
                  <td className="p-2">{att.checkIn}</td>
                  <td className="p-2">{att.checkOut || '-'}</td>
                  <td className="p-2">{att.hours || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </main>
      </div>
    </div>
  );
};

export default Attendance;
