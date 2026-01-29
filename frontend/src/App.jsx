import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/pages/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

import MainLayout from "./components/Layout/MainLayout";

import FeedPage from "./pages/FeedPage";
import CreatePostPage from "./pages/CreatePostPage";
import SavePost from "./pages/SavePost";
import ProfilePage from "./pages/ProfilePage";
import MyPost from "./pages/MyPost";
import EditPost from "./pages/EditPost";
import UserProfilePage from "./pages/UserProfilePage";

function App() {
  return (
    <>
      <Routes>
        {/* Redirect root to Feed */}
        <Route path="/" element={<Navigate to="/feed" replace />} />

        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/feed"
          element={
            <ProtectedRoute>
              <MainLayout>
                <FeedPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/feed/user/:id"
          element={
            <ProtectedRoute>
              <MainLayout>
                <UserProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-post"
          element={
            <ProtectedRoute>
              <MainLayout>
                <CreatePostPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-post"
          element={
            <ProtectedRoute>
              <MainLayout>
                <MyPost />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-post/edit-post/:id"
          element={
            <ProtectedRoute>
              <MainLayout>
                <EditPost />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/save"
          element={
            <ProtectedRoute>
              <MainLayout>
                <SavePost />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
