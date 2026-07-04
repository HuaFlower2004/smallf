import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import StudentDetail from './pages/StudentDetail'
import HighRiskStudents from './pages/HighRiskStudents'
import PipelinePage from './pages/PipelinePage'
import KnowledgeGraph from './pages/KnowledgeGraph'
import Reports from './pages/Reports'

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/students" element={<Students />} />
        <Route path="/students/:id" element={<StudentDetail />} />
        <Route path="/high-risk" element={<HighRiskStudents />} />
        <Route path="/pipeline" element={<PipelinePage />} />
        <Route path="/knowledge-graph" element={<KnowledgeGraph />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
