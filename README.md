# CSEC ASTU Bootcamp Management System - Frontend

A modern React frontend for managing bootcamps at CSEC ASTU with role-based access control and contextual permissions.

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Zustand** - Global state management
- **React Query** - Server state management
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Lucide React** - Icons

## Features

### Authentication
- JWT-based authentication with automatic token refresh
- Role-based access control (Admin/Student)
- Dual-view mode for Admin users (Admin view / User view)

### Admin Features
- User management (create, edit, delete users)
- Bootcamp management (create, edit, delete bootcamps)
- Full access to all bootcamp features
- Analytics dashboard

### Bootcamp Features
- **Sessions** - Schedule and manage bootcamp sessions
- **Tasks** - Create assignments with due dates and grading
- **Groups** - Organize students into teams
- **Announcements** - Broadcast messages to bootcamp members
- **Attendance** - Track session attendance (coming soon)

### Contextual Role-Based UI
Users can have different roles in different bootcamps:
- **Instructor** - Full management access within the bootcamp
- **Helper** - Assist with bootcamp management
- **Student** - Participate in bootcamp activities

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Backend server running on `http://localhost:5000`

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:5000
```

## Project Structure

```
src/
├── api/
│   ├── client.ts              # Axios instance with interceptors
│   └── services/              # API service modules
├── components/
│   ├── bootcamp/              # Bootcamp feature components
│   └── ProtectedRoute.tsx     # Route guard
├── layouts/
│   ├── AdminLayout.tsx        # Admin view layout
│   └── MainLayout.tsx         # User view layout
├── pages/
│   ├── admin/                 # Admin pages
│   ├── auth/                  # Authentication pages
│   └── bootcamp/              # Bootcamp pages
├── store/
│   └── authStore.ts           # Authentication state
├── types/
│   └── index.ts               # TypeScript definitions
├── App.tsx                    # Main app component
└── main.tsx                   # Entry point
```

## Key Concepts

### Dual-View Mode
Admin users can toggle between:
- **Admin View** - Full system management with AdminLayout
- **User View** - Participate as a regular user with MainLayout

### Contextual Permissions
The UI adapts based on the user's role within each bootcamp:
- Instructors see management controls
- Helpers see limited management features
- Students see participation features only

### Automatic Token Refresh
The API client automatically refreshes expired access tokens using the refresh token, providing a seamless authentication experience.

## CSEC ASTU Divisions

- Competitive Programming
- Development
- Cyber Security
- Capacity Building
- Data Science

## Development Notes

- The app uses a dark theme with custom surface colors
- All API calls are cached with React Query for optimal performance
- Forms include loading states and error handling
- Mobile-responsive design with collapsible sidebar

## License

Private - CSEC ASTU
