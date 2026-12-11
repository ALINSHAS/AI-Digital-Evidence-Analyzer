
import { useState } from 'react'
import API from '../api/axios'

function UploadEvidence() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleUpload = async (e) => {
    e.preventDefault()

    if (!file) {
      setMessage('Please select a file.')
      return
    }

    const formData = new FormData()
    formData.append('title', file.name)
    formData.append('file', file)

    try {
      setLoading(true)
      setMessage('')

      const response = await API.post('documents/', formData)

      setMessage(response.data.message || 'Upload successful!')
      setFile(null)
      e.target.reset()
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Upload failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mt-5">
      <h2>Upload Digital Evidence</h2>

      <form onSubmit={handleUpload}>
        <input
          type="file"
          className="form-control"
          accept=".pdf,.docx,.jpg,.jpeg,.png"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <button
          type="submit"
          className="btn btn-primary mt-3"
          disabled={loading}
        >
          {loading ? 'Uploading...' : 'Upload Evidence'}
        </button>
      </form>

      {message && <p className="mt-3">{message}</p>}
    </div>
  )
}

export default UploadEvidence
