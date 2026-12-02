import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/UI';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import { CoursesPage } from './pages/CoursesPage';
import { CourseDetailsPage } from './pages/CourseDetailsPage';
import { ContestsPage } from './pages/ContestsPage';
import { ContestDetailsPage } from './pages/ContestDetailsPage';
import { CodingWorkspacePage } from './pages/CodingWorkspacePage';
import { ProblemsPage } from './pages/ProblemsPage';
import { PracticePage } from './pages/PracticePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { DiscussPage } from './pages/DiscussPage';
import { SubmissionsPage } from './pages/SubmissionsPage';
import { BlogsPage } from './pages/BlogsPage';
import { MyDoubtsPage } from './pages/MyDoubtsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ManagerDashboardPage } from './pages/ManagerDashboardPage';
import { AttendancePage, BookmarksPage, OrdersPage } from './pages/UserSubPages';

const AppShell: React.FC = () => {
  const { isAuthenticated } = useApp();
  const location = useLocation();
  const isWorkspace =
    location.pathname.startsWith('/workspace') ||
    location.pathname === '/code' ||
    location.pathname === '/compiler';

  if (!isAuthenticated && location.pathname !== '/login') {
    return <Navigate to="/login" replace />;
  }

  if (location.pathname === '/login') {
    return (
      <>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
        <ToastContainer />
      </>
    );
  }

  return (
    <div
      className={
        isWorkspace
          ? 'w-screen h-dvh overflow-hidden flex flex-col bg-[#1E1E1E] text-white'
          : 'min-h-screen flex flex-col bg-[#1E1E1E] text-white transition-colors'
      }
    >
      <Navbar />
      <main className={isWorkspace ? 'flex-1 pt-16 min-h-0 overflow-hidden' : 'flex-1 pt-16'}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/problems" element={<ProblemsPage />} />
          <Route path="/workspace/:problemId" element={<CodingWorkspacePage />} />
          <Route path="/code" element={<CodingWorkspacePage />} />
          <Route path="/compiler" element={<CodingWorkspacePage />} />
          <Route path="/contests" element={<ContestsPage />} />
          <Route path="/compete" element={<ContestsPage />} />
          <Route path="/contests/:contestId" element={<ContestDetailsPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:courseId" element={<CourseDetailsPage />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/discuss" element={<DiscussPage />} />
          <Route path="/submissions" element={<SubmissionsPage />} />
          <Route path="/blogs" element={<BlogsPage />} />
          <Route path="/doubts" element={<MyDoubtsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/manager" element={<ManagerDashboardPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isWorkspace && <Footer />}
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
