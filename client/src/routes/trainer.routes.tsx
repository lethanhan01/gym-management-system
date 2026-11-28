import { lazy } from 'react'
import { Route } from 'react-router-dom'
import { ProtectedRoute } from '../components/shared/protected-route/ProtectedRoute'
import { DashboardLayout } from './dashboard-layout.lazy'

// Trainer
const TrainerDashboardPage = lazy(() => import('../pages/trainer/DashboardPage'))
const TrainerChatPage = lazy(() => import('../pages/trainer/chat/TrainerChatPage'))
const TrainerProfilePage = lazy(() => import('../pages/trainer/ProfilePage'))
const StudentsListPage = lazy(() => import('../pages/trainer/students/StudentsListPage'))
const StudentDetailPage = lazy(() => import('../pages/trainer/students/StudentDetailPage'))
const AddProgressPage = lazy(() => import('../pages/trainer/students/AddProgressPage'))
const ProgressListPage = lazy(() => import('../pages/trainer/students/ProgressListPage'))
const CreateSessionPage = lazy(() => import('../pages/trainer/sessions/CreateSessionPage'))
const TrainerSessionsPage = lazy(() => import('../pages/trainer/sessions/CalendarPage'))
const WorkoutPlansPage = lazy(() => import('../pages/trainer/plans/WorkoutPlansPage'))
const TrainerPlanBuilderPage = lazy(() => import('../pages/trainer/plans/PlanBuilderPage'))
const LessonPlanListPage = lazy(() => import('../pages/trainer/plans/LessonPlanListPage'))
const CreateLessonPlanPage = lazy(() => import('../pages/trainer/plans/CreateLessonPlanPage'))
const ExercisesPage = lazy(() => import('../pages/trainer/exercises/ExercisesPage'))
const NutritionPlansPage = lazy(() => import('../pages/trainer/nutrition/NutritionPlansPage'))
const NutritionPlanBuilderPage = lazy(
  () => import('../pages/trainer/nutrition/NutritionPlanBuilderPage')
)

export const trainerRoutes = (
  <Route
    element={
      <ProtectedRoute allowedRoles={['trainer']}>
        <DashboardLayout />
      </ProtectedRoute>
    }
  >
    <Route path="/trainer" element={<TrainerDashboardPage />} />
    <Route path="/trainer/profile" element={<TrainerProfilePage />} />
    <Route path="/trainer/chat" element={<TrainerChatPage />} />
    <Route path="/trainer/students" element={<StudentsListPage />} />
    <Route path="/trainer/students/:id" element={<StudentDetailPage />} />
    <Route path="/trainer/students/:id/progress" element={<AddProgressPage />} />
    <Route path="/trainer/students/:id/progress/list" element={<ProgressListPage />} />
    <Route path="/trainer/sessions" element={<TrainerSessionsPage />} />
    <Route path="/trainer/sessions/create" element={<CreateSessionPage />} />
    <Route path="/trainer/plans" element={<WorkoutPlansPage />} />
    <Route path="/trainer/plans/:id/builder" element={<TrainerPlanBuilderPage />} />
    <Route path="/trainer/lesson-plans" element={<LessonPlanListPage />} />
    <Route path="/trainer/lesson-plans/create" element={<CreateLessonPlanPage />} />
    <Route path="/trainer/lesson-plans/:id/edit" element={<CreateLessonPlanPage />} />
    <Route path="/trainer/exercises" element={<ExercisesPage />} />
    <Route path="/trainer/nutrition-plans" element={<NutritionPlansPage />} />
    <Route path="/trainer/nutrition-plans/:id/builder" element={<NutritionPlanBuilderPage />} />
  </Route>
)
