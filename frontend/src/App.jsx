/**
 * App.jsx - Root component with routing
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Layout from './components/Common/Layout'
import Home         from './pages/Home'
import Register     from './pages/Register'
import InterviewPage from './pages/InterviewPage'
import ResumePage   from './pages/ResumePage'
import Results      from './pages/Results'
import AdminDashboard from './pages/AdminDashboard'
import CandidateDetail from './pages/CandidateDetail'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a2030',
            color: '#e2e8f0',
            border: '1px solid #2a3448'
          }
        }}
      />
      <Routes>
        {/* Candidate flow - no sidebar */}
        <Route path="/"          element={<Home />} />
        <Route path="/register"  element={<Register />} />
        <Route path="/interview/:id" element={<InterviewPage />} />
        <Route path="/resume/:id"    element={<ResumePage />} />
        <Route path="/results/:id"   element={<Results />} />

        {/* Admin flow - with sidebar layout */}
        <Route path="/admin" element={<Layout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="candidate/:id" element={<CandidateDetail />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}
