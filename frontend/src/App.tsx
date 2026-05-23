import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./store/authStore";
import Login from "./pages/auth/Login";
import AdminDashboard from "./pages/admin/AdminDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";
import BootcampList from "./pages/admin/BootcampList";
import AdminBootcampDetail from "./pages/admin/AdminBootcampDetail";
import UserManagement from "./pages/admin/UserManagement";
import DivisionManagement from "./pages/admin/DivisionManagement";
import DivisionBootcamps from "./pages/admin/DivisionBootcamps";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import MyBootcamps from "./pages/MyBootcamps";
import QRScannerPage from "./pages/student/QRScannerPage";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";
import MainLayout from "./layouts/MainLayout";
import MySubmissions from "./pages/student/MySubmissions";
import BootcampDetail from "./pages/bootcamp/BootcampDetail";

function App() {
  const { isAuthenticated, user, viewMode } = useAuthStore();

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
      if (!savedTheme) {
        localStorage.setItem("theme", "light");
      }
    }
  }, []);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#1f2937",
            color: "#fff",
            fontWeight: "500",
          },
          success: {
            iconTheme: {
              primary: "#10b981",
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />
      <Routes>
        <Route
          path="/login"
          element={!isAuthenticated ? <Login /> : <Navigate to="/" />}
        />

        <Route element={<ProtectedRoute />}>
          {user?.role === "Admin" && viewMode === "Admin" ? (
            <Route element={<AdminLayout />}>
              <Route path="/" element={<AdminDashboard />} />
              <Route path="/bootcamps" element={<BootcampList />} />
              <Route path="/bootcamps/:id" element={<AdminBootcampDetail />} />
              <Route path="/users" element={<UserManagement />} />
              <Route path="/divisions" element={<DivisionManagement />} />
              <Route
                path="/divisions/:id/bootcamps"
                element={<DivisionBootcamps />}
              />
              {/* <Route path="/reports" element={<Reports />} /> */}
              <Route path="/settings" element={<Settings />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          ) : (
            <Route element={<MainLayout />}>
              <Route path="/" element={<StudentDashboard />} />
              <Route path="/my-bootcamps" element={<MyBootcamps />} />
              <Route path="/submissions" element={<MySubmissions />} />
              <Route
                path="/bootcamps/:id"
                element={<BootcampDetail />}
              />
              <Route path="/qr-scanner" element={<QRScannerPage />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          )}
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}



export default App;
