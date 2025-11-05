# Office Management Dashboard

A comprehensive office management system built with React, Vite, Tailwind CSS, and Node.js/Express backend with MongoDB.

## Features

- **Authentication**: JWT-based login/signup with role-based access (Admin/Employee)
- **Employee Management**: Add, edit, delete employees
- **Attendance Tracking**: Check-in/check-out system with daily attendance records
- **Leave Management**: Apply for leaves, admin approval system
- **Salary Management**: Manage salaries, bonuses, deductions with PDF payslips
- **Project Management**: Create projects, assign employees, track tasks
- **Notice Board**: Post announcements and communications
- **Reports & Analytics**: Dashboard with charts, PDF/CSV export
- **Settings**: Profile management, password change, dark mode toggle
- **Responsive Design**: Mobile, tablet, and desktop friendly

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, React Router, Axios, Chart.js
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt
- **Deployment**: Vercel (Frontend), Render/Railway (Backend), MongoDB Atlas

## Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables in `.env`:
   ```
   MONGO_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_jwt_secret
   ```
4. Start the development server: `npm run dev`
5. Start the backend server: `node server.cjs`

## Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Deploy

### Backend (Render/Railway)
1. Push backend code to GitHub
2. Connect to Render/Railway
3. Set environment variables: MONGO_URI, JWT_SECRET
4. Set start command: `node server.cjs`
5. Deploy

### Database (MongoDB Atlas)
1. Create cluster on MongoDB Atlas
2. Get connection string
3. Whitelist IP addresses or use 0.0.0.0/0 for testing
4. Add connection string to environment variables

## Usage

- **Admin**: Full access to all features
- **Employee**: Access to personal data, attendance, leaves, salary view

## API Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `PUT /api/auth/change-password` - Change password
- `GET /api/users` - Get all users (Admin)
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance/checkin` - Check in
- `POST /api/attendance/checkout` - Check out
- `GET /api/leaves` - Get leave requests
- `POST /api/leaves` - Apply for leave
- `GET /api/salary` - Get salary information
- `GET /api/projects` - Get projects
- `GET /api/notices` - Get notices
- `GET /api/analytics` - Get dashboard analytics

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push to branch
5. Create a Pull Request
