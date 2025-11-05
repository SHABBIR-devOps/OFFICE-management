# Office Management Dashboard - TODO List

## Phase 1: Project Setup ✅
- [x] Create React project using Vite
- [x] Install and configure Tailwind CSS
- [x] Create basic folder structure (src/components, src/pages, src/context, src/utils, src/assets)
- [x] Install React Router DOM and set up basic routes (Login, Dashboard, etc.)

## Phase 2: Authentication System ✅
- [x] Implement authentication using JWT
- [x] Create Login, Signup, and Forgot Password pages
- [x] Add role-based routing (Admin and Employee should have different access)
- [x] Redirect users to Dashboard after login; otherwise, show Login page

## Phase 3: Employee Management ✅
- [x] Create Employee List page (table view)
- [x] Add form to Add New Employee (name, email, department, joining date, etc.)
- [x] Implement Edit and Delete employee functionality
- [x] Create MongoDB collection named users and connect it through API

## Phase 4: Attendance Management ✅
- [x] Design Attendance Page
- [x] Build Check-in / Check-out system for employees
- [x] Store daily attendance in MongoDB (collection: attendance)
- [x] Show attendance summary and monthly chart using Chart.js or Recharts

## Phase 5: Leave Management ✅
- [x] Create Leave Application Form (type, date range, reason)
- [x] Build Admin Leave Approval / Rejection system
- [x] Create MongoDB collection leaves and connect it to API
- [x] Show employee leave status (Pending / Approved / Rejected) on dashboard

## Phase 6: Salary / Payroll System ✅
- [x] Create Salary Management Page
- [x] Include fields for base salary, bonus, and deductions
- [x] Add option to generate and download payslip (PDF)
- [x] Create MongoDB collection salary

## Phase 7: Project / Task Management ✅
- [x] Build Project List Page
- [x] Add options to Add / Edit / Delete projects
- [x] Implement Task status tracking (To-Do, In Progress, Done)
- [x] Show assigned employees under each project
- [x] Use MongoDB collection projects

## Phase 8: Notice Board / Communication ✅
- [x] Create Notice Board Page
- [x] Allow Admins to post new notices
- [x] Employees can only view notices
- [x] Create MongoDB collection notice

## Phase 9: Reports & Analytics ✅
- [x] On Dashboard Home, show analytics summary (Total Employees, Total Projects, Today's Attendance, Pending Leave Requests)
- [x] Create Attendance Report Chart
- [x] Create Salary Expense Chart
- [x] Add Export to PDF/CSV functionality

## Phase 10: Settings & UI Enhancements ✅
- [x] Build Profile Settings page
- [x] Add Password Change option
- [x] Implement Light/Dark Mode toggle
- [x] Add Notifications Dropdown (optional)
- [x] Make all pages fully responsive (mobile and tablet-friendly)

## Phase 11: Backend API (Node + Express) ✅
- [x] Set up Express.js backend
- [x] Add MongoDB connection in .env file
- [x] Create CRUD routes for: users, attendance, leaves, salary, projects, notice
- [x] Implement authentication middleware for protected routes
- [x] Test all APIs with Postman

## Phase 12: Deployment ✅
- [x] Deploy Frontend (React) to Vercel or Netlify
- [x] Deploy Backend (Node + Express) to Render or Railway
- [x] Connect MongoDB Atlas database
- [x] Add all environment variables (.env): Mongo URI, JWT secret, etc.
- [x] Final test all pages and submit project

## Bonus (Optional Advanced Features)
- [ ] Add AI Assistant (e.g., for HR chat or smart summaries)
- [ ] Integrate Google Calendar API for scheduling
- [ ] Create Attendance Prediction or Auto Summary with AI
- [ ] Add File Upload (for resumes, reports, documents, etc.)
