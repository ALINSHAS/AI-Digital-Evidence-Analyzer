
import Navbar from '../components/Navbar'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import API from '../api/axios'

function Dashboard() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get('documents/')
      .then(response => {
        const data = response.data.results || response.data
        setDocuments(data)
      })
      .catch(error => console.error(error))
      .finally(() => setLoading(false))
  }, [])

  const total = documents.length
  const pending = documents.filter(doc => doc.status === 'Pending').length
  const completed = documents.filter(doc => doc.status === 'Completed').length
  const failed = documents.filter(doc => doc.status === 'Failed').length

  const stats = [
    { title: 'Total Evidence', value: total, color: 'primary' },
    { title: 'Completed', value: completed, color: 'success' },
    { title: 'Pending', value: pending, color: 'warning' },
    { title: 'Failed', value: failed, color: 'danger' }
  ]

  return (
    <>
      <Navbar />

      <div className="container mt-5 mb-5">
        <h2 className="fw-bold">AI Digital Evidence Analyzer</h2>

        <p className="text-muted">
          Upload and analyze digital evidence using AI.
        </p>

        <div className="mb-4">
          <Link to="/upload" className="btn btn-primary w-100 mb-2">
            Upload Evidence
          </Link>

          <Link to="/evidence" className="btn btn-success w-100">
            View Existing Evidence
          </Link>
        </div>

        <h5 className="fw-bold mb-3">Evidence Overview</h5>

        {loading ? (
          <p>Loading dashboard...</p>
        ) : (
          <div className="row g-3">
            {stats.map((item, index) => (
              <div className="col-md-3 col-sm-6" key={index}>
                <div className="card shadow-sm border-0 p-4 h-100">
                  <h6 className="text-muted">{item.title}</h6>
                  <h2 className={`text-${item.color} fw-bold`}>
                    {item.value}
                  </h2>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

export default Dashboard
