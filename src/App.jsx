import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Employees from './pages/Employees';
import Attendance from './pages/Attendance';
import Leaves from './pages/Leaves';
import Salary from './pages/Salary';
import Projects from './pages/Projects';
import Notices from './pages/Notices';
import Settings from './pages/Settings';

function App() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  return (
    <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/employees" element={token && isAdmin ? <Employees /> : <Login />} />
          <Route path="/attendance" element={token ? <Attendance /> : <Login />} />
          <Route path="/leaves" element={token ? <Leaves /> : <Login />} />
          <Route path="/salary" element={token && isAdmin ? <Salary /> : <Login />} />
          <Route path="/projects" element={token ? <Projects /> : <Login />} />
          <Route path="/notices" element={token ? <Notices /> : <Login />} />
          <Route path="/settings" element={token ? <Settings /> : <Login />} />
          <Route path="/dashboard" element={token ? <Dashboard /> : <Login />} />
          <Route path="/" element={token ? <Dashboard /> : <Login />} />
        </Routes>
    </Router>
  );
}

export default App;
