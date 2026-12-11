import Navbar from '../components/Navbar'
import { useEffect, useState } from 'react'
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
    if (!window.confirm('Delete this evidence?')) return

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

  if (loading) return <p className="container mt-4">Loading evidence...</p>

    return (
    <>
     <Navbar />

        <div className="container mt-5">
      <h2>Uploaded Evidence</h2>

      <input
        type="text"
        className="form-control mb-3 mt-4"
        placeholder="Search evidence by title..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />
        <select
        className="form-select mb-3"
        value={fileType}
        onChange={e => setFileType(e.target.value)}
        >
        <option value="All">All File Types</option>
        <option value="PDF">PDF</option>
        <option value="DOCX">DOCX</option>
        <option value="JPG">JPG</option>
        <option value="PNG">PNG</option>
        </select>
        <select
  className="form-select mb-3"
  value={status}
  onChange={e => setStatus(e.target.value)}
>
  <option value="All">All Status</option>
  <option value="Pending">Pending</option>
  <option value="Completed">Completed</option>
  <option value="Failed">Failed</option>
</select>
      <table className="table table-bordered table-hover">
        <thead className="table-dark">
          <tr>
            <th>Title</th>
            <th>File Type</th>
            <th>Status</th>
            <th>Uploaded At</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {filteredDocuments.map(doc => (
            <tr key={doc.id}>
              <td>{doc.title}</td>
              <td>{doc.file_type}</td>
              <td>{doc.status}</td>
              <td>{new Date(doc.uploaded_at).toLocaleString()}</td>
              <td>
                <button className="btn btn-success btn-sm me-2"
                  onClick={() => handleDownload(doc)}>
                  Download
                </button>

                <button className="btn btn-primary btn-sm me-2"
                  onClick={() => window.location.href = `/evidence/${doc.id}`}>
                  View Details
                </button>

                <button className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(doc.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {filteredDocuments.length === 0 && <p>No evidence found.</p>}
    </div>
    </>
  )
}

export default EvidenceList
