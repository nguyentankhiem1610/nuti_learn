import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout.jsx'
import { AuthLayout } from '../layouts/AuthLayout.jsx'
import { FocusLayout } from '../layouts/FocusLayout.jsx'
import { MainLayout } from '../layouts/MainLayout.jsx'
import NotFoundPage from '../pages/public/NotFoundPage.jsx'
import LandingPage from '../pages/public/LandingPage.jsx'
import { AppFrame } from './AppFrame.jsx'
import { GuestOnly, RequireAuth, Splash } from './guards.jsx'

const pages = import.meta.glob(['../pages/{public,app,admin}/*Page.jsx', '!**/LandingPage.jsx', '!**/NotFoundPage.jsx'])
const page = (path) => {
  const Page = lazy(pages[`../pages/${path}Page.jsx`])
  return <Page />
}

export const router = createBrowserRouter([
  {
    element: <AppFrame />,
    hydrateFallbackElement: <Splash />,
    errorElement: <NotFoundPage crashed />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: 'privacy', element: <Suspense fallback={<Splash />}>{page('public/Privacy')}</Suspense> },
      {
        element: <AuthLayout />,
        children: [
          { element: <GuestOnly />, children: [
            { path: 'login', element: page('public/Login') },
            { path: 'register', element: page('public/Register') },
            { path: 'forgot-password', element: page('public/ForgotPassword') },
          ] },
          { path: 'reset-password', element: page('public/ResetPassword') },
        ],
      },
      {
        element: <RequireAuth />,
        children: [{
          path: 'app/exercises/:exerciseId',
          element: <FocusLayout />,
          children: [{ index: true, element: page('app/ExercisePlayer') }],
        }, {
          path: 'app',
          element: <MainLayout />,
          children: [
            { index: true, element: page('app/Dashboard') },
            { path: 'translate', element: page('app/Translate') },
            { path: 'dictionary', element: page('app/Dictionary') },
            { path: 'dictionary/:word', element: page('app/WordDetail') },
            { path: 'vocabulary', element: page('app/Vocabulary') },
            { path: 'flashcards', element: page('app/Flashcards') },
            { path: 'courses', element: page('app/Courses') },
            { path: 'courses/:courseId', element: page('app/CourseDetail') },
            { path: 'courses/:courseId/lessons/:lessonId', element: page('app/Lesson') },
            { path: 'exercises', element: page('app/Exercises') },
            { path: 'history', element: page('app/History') },
            { path: 'settings', element: page('app/Settings') },
            { path: '*', element: <Navigate to="/app" replace /> },
          ],
        }],
      },
      {
        element: <RequireAuth roles={['admin', 'editor']} />,
        children: [{
          path: 'admin',
          element: <AdminLayout />,
          children: [
            { index: true, element: page('admin/AdminDashboard') },
            { path: 'dictionary', element: page('admin/ManageDictionary') },
            { path: 'vocabulary', element: page('admin/ManageWordSets') },
            { path: 'courses', element: page('admin/ManageCourses') },
            { path: 'lessons', element: page('admin/ManageLessons') },
            { path: 'exercises', element: page('admin/ManageExercises') },
            { path: 'publishing', element: page('admin/Publishing') },
            { element: <RequireAuth roles={['admin']} />, children: [
              { path: 'users', element: page('admin/ManageUsers') },
              { path: 'reports', element: page('admin/ManageReports') },
              { path: 'statistics', element: page('admin/Statistics') },
            ] },
            { path: '*', element: <Navigate to="/admin" replace /> },
          ],
        }],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
