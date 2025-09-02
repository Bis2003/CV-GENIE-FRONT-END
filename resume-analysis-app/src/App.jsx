import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import About from "./pages/About";
import ResumeAnalysis from "./pages/ResumeAnalysis";
import MultipleResumeAnalysis from "./pages/MultipleResumeAnalysis";
import EditableTemplate from "./pages/EditableTemplate";
import Chatbot from "./components/Chatbot";
import Login from './components/Login';
import Signup from './components/Signup';
import Footer from "./components/footer.jsx";
// import Footer from './components/Footer';
import { AuthProvider } from './AuthContext.jsx';
import { useAuth } from './useAuth.js';

// ProtectedRoute component to restrict access to certain routes
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh', // Full viewport height
          fontSize: '3rem',
          fontWeight: '700',
          color: '#ffffff',
          letterSpacing: '-0.5px',
          textShadow: '0 0 8px rgba(255, 255, 255, 0.3)',

        }}
      >
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};


function App() {
  return (
    <AuthProvider>
      <div className="app">
        <Navbar />
        <Routes>
          {/* Unrestricted routes */}
          <Route path="/" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected routes */}
          <Route
            path="/resume-analysis"
            element={
              <ProtectedRoute>
                <ResumeAnalysis />
              </ProtectedRoute>
            }
          />
          <Route
            path="/multiple-resume-analysis"
            element={
              <ProtectedRoute>
                <MultipleResumeAnalysis />
              </ProtectedRoute>
            }
          />
          <Route
            path="/editable-template"
            element={
              <ProtectedRoute>
                <EditableTemplate />
              </ProtectedRoute>
            }
          />

          {/* Redirect any unknown routes to home */}
          <Route path="*" element={<Navigate to="/" replace />} />

          
          
        </Routes>
        <Chatbot /> {/* Chatbot remains unrestricted on all pages */}
        <Footer />
      </div>
    </AuthProvider>
  );
}

export default App;