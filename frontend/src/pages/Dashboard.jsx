import Navbar from '../components/Navbar'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import API from '../api/axios'
function Dashboard() {
    const [total, setTotal] = useState(0)
    const [pending, setPending] = useState(0)

useEffect(() => {
  API.get('documents/')
    .then(response => {
      const data = response.data.results || response.data
      setTotal(data.length)
      setPending(data.filter(doc => doc.status === 'Pending').length)
    })
    .catch(error => console.error(error))
}, [])
  return (
    <>
      <Navbar />

      <div className="container mt-5">
        <h2>AI Digital Evidence Analyzer</h2>
        <p className="text-muted">
          Upload and analyze digital evidence using AI.
        </p>

        <Link to="/upload" className="btn btn-primary">
          Upload Evidence
        </Link>
        <Link to="/evidence" className="btn btn-success ms-2">
  View Existing Evidence
</Link>
        <div className="card p-4 mt-4">
  <h5>Total Evidence Uploaded</h5>
  <h2>{total}</h2>
  
  
</div>
<div className="card p-4 mt-3">
  <h5>Pending Evidence</h5>
  <h2>{pending}</h2>
</div>

      </div>
      
    </>
  )
}

export default Dashboard