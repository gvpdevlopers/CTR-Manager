// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import { BHW_ENABLED, REDDIT_CTR_ENABLED } from "./config/platforms";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Login from "./pages/Login";
import AdminLayout from "./layouts/AdminLayout";
import EmployeeLayout from "./layouts/EmployeeLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import EmployeeDashboard from "./pages/employee/EmployeeDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import EmployeeRoute from "./components/EmployeeRoute";
import MyAccounts from "./pages/employee/MyAccounts";
import AddAccounts from "./pages/employee/AddAccounts";
import InstagramAccounts from "./pages/employee/InstagramAccounts";
import RedditAccounts from "./pages/employee/RedditAccounts";
import QuoraAccounts from "./pages/employee/QuoraAccounts";
import BhwAccounts from "./pages/employee/BhwAccounts";
import DailyTasks from "./pages/employee/DailyTasks";
import Keywords from "./pages/employee/Keywords";
import AdminAddAccounts from "./pages/admin/AdminAddAccounts";
import AdminInstagramAccounts from "./pages/admin/AdminInstagramAccounts";
import AdminRedditAccounts from "./pages/admin/AdminRedditAccounts";
import AdminQuoraAccounts from "./pages/admin/AdminQuoraAccounts";
import AdminBhwAccounts from "./pages/admin/AdminBhwAccounts";
import AdminEmployees from "./pages/admin/AdminEmployees";
import AdminDailyTasks from "./pages/admin/AdminDailyTasks";
import AdminKeywords from "./pages/admin/AdminKeywords";
import InstagramCTR from "./pages/admin/InstagramCTR";
import RedditCTR from "./pages/admin/RedditCTR";
import QuoraCTR from "./pages/admin/QuoraCTR";
import QuoraArchive from "./pages/QuoraArchive";
import BhwCTR from "./pages/admin/BhwCTR";

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Routes>
          <Route path="/" element={<Login />} />

          <Route
            path="/admin/*"
            element={
              <ProtectedRoute>
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="employees" element={<AdminEmployees />} />
            <Route path="add-accounts" element={<AdminAddAccounts />} />
            <Route path="instagram-ctr" element={<InstagramCTR />} />
            <Route path="reddit-ctr" element={REDDIT_CTR_ENABLED ? <RedditCTR /> : <Navigate to="/admin" replace />} />
            <Route path="quora-ctr" element={<QuoraCTR />} />
            <Route path="bhw-ctr" element={BHW_ENABLED ? <BhwCTR /> : <Navigate to="/admin" replace />} />
            <Route path="instagram" element={<AdminInstagramAccounts />} />
            <Route path="reddit" element={<AdminRedditAccounts />} />
            <Route path="quora" element={<AdminQuoraAccounts />} />
            <Route path="quora-archive" element={<QuoraArchive />} />
            <Route path="bhw" element={BHW_ENABLED ? <AdminBhwAccounts /> : <Navigate to="/admin" replace />} />
            <Route path="tasks" element={<AdminDailyTasks />} />
            <Route path="keywords" element={<AdminKeywords />} />
          </Route>

          <Route
            path="/employee/*"
            element={
              <ProtectedRoute>
                <EmployeeRoute>
                  <EmployeeLayout />
                </EmployeeRoute>
              </ProtectedRoute>
            }
          >
            <Route index element={<EmployeeDashboard />} />
            <Route path="accounts" element={<MyAccounts />} />
            <Route path="add-accounts" element={<AddAccounts />} />
            <Route path="instagram" element={<InstagramAccounts />} />
            <Route path="reddit" element={<RedditAccounts />} />
            <Route path="quora" element={<QuoraAccounts />} />
            <Route path="quora-archive" element={<QuoraArchive />} />
            <Route path="bhw" element={BHW_ENABLED ? <BhwAccounts /> : <Navigate to="/employee" replace />} />
            <Route path="tasks" element={<DailyTasks />} />
            <Route path="keywords" element={<Keywords />} />
          </Route>
        </Routes>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
