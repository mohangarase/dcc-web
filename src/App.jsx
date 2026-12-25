import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Layout } from './components/Layout';
import { PublicLayout } from './components/PublicLayout';
import { PublicHomePage } from './pages/public/PublicHomePage';
import { CoursesPublicPage } from './pages/public/CoursesPublicPage';
import { CourseDetailPage } from './pages/public/CourseDetailPage';
import { BatchesPublicPage } from './pages/public/BatchesPublicPage';
import { OnlineAdmissionPage } from './pages/public/OnlineAdmissionPage';
import { MyAcademicsPage } from './pages/MyAcademicsPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { QuizzesPage } from './pages/QuizzesPage';
import { QuizPlayPage } from './pages/QuizPlayPage';
import { ResultsPage } from './pages/ResultsPage';
import { ResultDetailPage } from './pages/ResultDetailPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { StudyMaterialsPage } from './pages/StudyMaterialsPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SupportPage } from './pages/SupportPage';
import { TypingPracticePage } from './pages/TypingPracticePage';
import { LiveClassroomPage } from './pages/LiveClassroomPage';
import { VideosPage } from './pages/VideosPage';
import { AboutPage } from './pages/AboutPage';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function AdaptiveWebsiteLayout() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Layout /> : <PublicLayout />;
}

function PublicHomeOrPortal() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/portal" replace /> : <PublicHomePage />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Home for Guests; Logged-in Students stay in Portal */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<PublicHomeOrPortal />} />
            </Route>

            {/* Shared Institute Pages: Public header for Guests, Portal header for Logged-in Students */}
            <Route element={<AdaptiveWebsiteLayout />}>
              <Route path="/courses" element={<CoursesPublicPage />} />
              <Route path="/courses/:slugOrId" element={<CourseDetailPage />} />
              <Route path="/batches" element={<BatchesPublicPage />} />
              <Route path="/admission" element={<OnlineAdmissionPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<SupportPage />} />
            </Route>

            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Authenticated Student Learning Portal */}
            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/portal" element={<DashboardPage />} />
              <Route path="/dashboard" element={<Navigate to="/portal" replace />} />
              <Route path="/my-course" element={<MyAcademicsPage />} />
              <Route path="/quizzes" element={<QuizzesPage />} />
              <Route path="/quizzes/:quizId/play" element={<QuizPlayPage />} />
              <Route path="/quizzes/:quizId/leaderboard" element={<LeaderboardPage />} />
              <Route path="/typing" element={<TypingPracticePage />} />
              <Route path="/live-classroom" element={<LiveClassroomPage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/results/:resultId" element={<ResultDetailPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/materials" element={<StudyMaterialsPage />} />
              <Route path="/videos" element={<VideosPage />} />
              <Route path="/announcements" element={<AnnouncementsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/support" element={<SupportPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
