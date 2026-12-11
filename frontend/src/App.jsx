import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import UploadEvidence from './pages/UploadEvidence'
import EvidenceList from './pages/EvidenceList'
import EvidenceDetails from './pages/EvidenceDetails'
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/upload" element={<UploadEvidence />} />
        <Route path="/evidence" element={<EvidenceList />} />
        <Route path="/evidence/:id" element={<EvidenceDetails />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App