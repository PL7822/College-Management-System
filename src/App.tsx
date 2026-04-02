import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Courses from "./pages/Courses";
import Fees from "./pages/Fees";
import MyCourses from "./pages/MyCourses";
import MyFees from "./pages/MyFees";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/students" element={<ProtectedRoute requiredRole="admin"><Students /></ProtectedRoute>} />
            <Route path="/courses" element={<ProtectedRoute requiredRole="admin"><Courses /></ProtectedRoute>} />
            <Route path="/fees" element={<ProtectedRoute requiredRole="admin"><Fees /></ProtectedRoute>} />
            <Route path="/my-courses" element={<ProtectedRoute requiredRole="student"><MyCourses /></ProtectedRoute>} />
            <Route path="/my-fees" element={<ProtectedRoute requiredRole="student"><MyFees /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
