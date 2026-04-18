import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Register from './components/auth/Register.jsx'
import VerifyOTP from './components/auth/VerifyOTP.jsx'
import Login from './components/auth/Login.jsx'
import ForgotPassword from './components/auth/ForgotPassword.jsx'
import ResetPassword from './components/auth/ResetPassword.jsx'
import LandingPage from './pages/LandingPage.jsx'
import Home from './pages/Home.jsx'
import Onboarding from './pages/Onboarding.jsx'
import PlatformDetail from './components/platforms/PlatformDetail.jsx'
import ResumeToolDetail from './components/resume-tools/ResumeToolDetail.jsx'
import CommunityDetail from './components/community/CommunityDetail.jsx'
import Admin from './pages/Admin.jsx'
import { Toaster } from 'sonner'

function App() {
    return (
        <Router>
            <Toaster position="top-right" richColors />
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/register" element={<Register />} />
                <Route path="/verify-otp" element={<VerifyOTP />} />
                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/home" element={<Home />} />
                <Route path="/onboarding" element={<Onboarding />} />
                <Route path="/platforms/:id" element={<PlatformDetail />} />
                <Route path="/resume-tools/:id" element={<ResumeToolDetail />} />
                <Route path="/community/:id" element={<CommunityDetail />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </Router>
    )
}

export default App
