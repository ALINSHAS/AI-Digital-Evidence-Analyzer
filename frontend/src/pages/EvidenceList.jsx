
import Navbar from '../components/Navbar'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API from '../api/axios'

function EvidenceList() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [fileType, setFileType] = useState('All')
  const [status, setStatus] = useState('All')

  useEffect(() => {
    API.get('documents/')
      .then(response => {
        setDocuments(response.data.results || response.data)
      })
      .catch(error => console.error('Error:', error))
      .finally(() => setLoading(false))
  }, [])

  const handleDownload = async (doc) => {
    try {
      const response = await API.get(
        `documents/${doc.id}/download/`,
        { responseType: 'blob' }
      )

      const url = window.URL.createObjectURL(response.data)
      const link = document.createElement('a')
      link.href = url
      link.download = doc.title
      link.click()
      window.URL.revokeObjectURL(url)
    } catch {
      alert('Download failed')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this evidence permanently?')) return

    try {
      await API.delete(`documents/${id}/delete/`)
      setDocuments(prev => prev.filter(doc => doc.id !== id))
    } catch {
      alert('Delete failed')
    }
  }

  const filteredDocuments = documents.filter(doc =>
    doc.title.toLowerCase().includes(search.toLowerCase()) &&
    (fileType === 'All' || doc.file_type === fileType) &&
    (status === 'All' || doc.status === status)
  )

  const getStatusClass = (value) => {
    switch (value) {
      case 'Completed':
        return 'bg-success'
      case 'Pending':
        return 'bg-warning text-dark'
      case 'Failed':
        return 'bg-danger'
      default:
        return 'bg-secondary'
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <p className="container mt-4">Loading evidence...</p>
      </>
    )
  }

  return (
    <>
      <Navbar />

      <div className="container mt-5 mb-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h2 className="fw-bold">Uploaded Evidence</h2>
            <p className="text-muted mb-0">
              Search, review and manage your digital evidence.
            </p>
          </div>

          <Link to="/upload" className="btn btn-primary">
            Upload New Evidence
          </Link>
        </div>

        <div className="card shadow-sm border-0 p-3 mb-4">
          <div className="row g-3">
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                placeholder="Search evidence by title..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <select
                className="form-select"
                value={fileType}
                onChange={e => setFileType(e.target.value)}
              >
                <option value="All">All File Types</option>
                <option value="PDF">PDF</option>
                <option value="DOCX">DOCX</option>
                <option value="JPG">JPG</option>
                <option value="JPEG">JPEG</option>
                <option value="PNG">PNG</option>
              </select>
            </div>

            <div className="col-md-3">
              <select
                className="form-select"
                value={status}
                onChange={e => setStatus(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-between mb-3">
          <span className="text-muted">
            Showing {filteredDocuments.length} of {documents.length} documents
          </span>
        </div>

        {filteredDocuments.length === 0 ? (
          <div className="card border-0 shadow-sm p-5 text-center">
            <h5>No evidence found</h5>
            <p className="text-muted">
              Try changing your search or filters.
            </p>
            <button
              className="btn btn-outline-primary mx-auto"
              onClick={() => {
                setSearch('')
                setFileType('All')
                setStatus('All')
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="card border-0 shadow-sm">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Title</th>
                    <th>File Type</th>
                    <th>Status</th>
                    <th>Uploaded At</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredDocuments.map(doc => (
                    <tr key={doc.id}>
                      <td className="fw-semibold">{doc.title}</td>
                      <td>{doc.file_type}</td>
                      <td>
                        <span className={`badge ${getStatusClass(doc.status)}`}>
                          {doc.status}
                        </span>
                      </td>
                      <td>
                        {new Date(doc.uploaded_at).toLocaleString()}
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-2">
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleDownload(doc)}
                          >
                            Download
                          </button>

                          <Link
                            to={`/evidence/${doc.id}`}
                            className="btn btn-primary btn-sm"
                          >
                            View
                          </Link>

                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(doc.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default EvidenceList
