import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: '📊' },
    { name: 'Employees', path: '/employees', icon: '👥' },
    { name: 'Attendance', path: '/attendance', icon: '⏰' },
    { name: 'Leaves', path: '/leaves', icon: '📅' },
    { name: 'Salary', path: '/salary', icon: '💰' },
    { name: 'Projects', path: '/projects', icon: '📋' },
    { name: 'Notices', path: '/notices', icon: '📢' },
    { name: 'Settings', path: '/settings', icon: '⚙️' },
  ];

  return (
    <div className="bg-gray-800 text-white w-64 min-h-screen p-4">
      <div className="mb-8">
        <h2 className="text-2xl font-bold">Office Manager</h2>
      </div>
      <nav>
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  location.pathname === item.path
                    ? 'bg-blue-600 text-white'
                    : 'hover:bg-gray-700'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="absolute bottom-4 left-4">
        <button onClick={() => { localStorage.clear(); window.location.href = '/login'; }} className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors">
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
