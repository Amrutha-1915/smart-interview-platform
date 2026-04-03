import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Placeholder pages (we'll build these later)
function HomePage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <h1 className="text-4xl font-bold text-blue-400">🏠 Home Page</h1>
    </div>
  )
}

function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <h1 className="text-4xl font-bold text-green-400">🔐 Login Page</h1>
    </div>
  )
}

function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <h1 className="text-4xl font-bold text-purple-400">📊 Dashboard</h1>
    </div>
  )
}

// Main App - controls which page shows based on URL
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App