
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import API from '../api/axios'
import Navbar from '../components/Navbar'

function formatLine(line, index) {
  const severityMatch = line.match(/\b(HIGH|MEDIUM|LOW|INFORMATIONAL)\b/i)

  const parts = line.split(/(\*\*.*?\*\*)/g)

  return (
    <div key={index} className="mb-2">
      {severityMatch && (
        <span className={`badge me-2 ${
          severityMatch[0].toUpperCase() === 'HIGH'
            ? 'bg-danger'
            : severityMatch[0].toUpperCase() === 'MEDIUM'
            ? 'bg-warning text-dark'
            : severityMatch[0].toUpperCase() === 'LOW'
            ? 'bg-success'
            : 'bg-info text-dark'
        }`}>
          {severityMatch[0].toUpperCase()}
        </span>
      )}

      {parts.map((part, i) =>
        part.startsWith('**') && part.endsWith('**')
          ? <strong key={i}>{part.slice(2, -2)}</strong>
          : part
      )}
    </div>
  )
}

function AnalysisReport({ text }) {
  if (!text) return <p>No AI analysis available.</p>

  return (
    <div className="analysis-report">
      {text.split('\n').map((line, index) => {
        const trimmed = line.trim()

        if (!trimmed) return <div key={index} className="mb-2" />

        if (trimmed.startsWith('### '))
          return <h5 key={index} className="mt-4 mb-3 text-primary">
            {trimmed.replace(/^#+\s*/, '')}
          </h5>

        if (trimmed.startsWith('## '))
          return <h4 key={index} className="mt-4 mb-3">
            {trimmed.replace(/^#+\s*/, '')}
          </h4>

        if (trimmed.startsWith('# '))
          return <h3 key={index} className="mt-4 mb-3">
            {trimmed.replace(/^#+\s*/, '')}
          </h3>

        if (/^[-*]\s/.test(trimmed))
          return (
            <ul key={index} className="mb-2">
              <li>{formatLine(trimmed.replace(/^[-*]\s/, ''), index)}</li>
            </ul>
          )

        if (/^(\d+\.)\s/.test(trimmed))
          return <h5 key={index} className="mt-3">
            {trimmed}
          </h5>

        return formatLine(trimmed, index)
      })}
    </div>
  )
}

function EvidenceDetails() {
  const { id } = useParams()
  const [document, setDocument] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get(`documents/${id}/`)
      .then(response => setDocument(response.data))
      .catch(error => console.error(error))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <p className="container mt-4">Loading...</p>

  if (!document) {
    return (
      <>
        <Navbar />
        <div className="container mt-4">Document not found.</div>
      </>
    )
  }

  return (
    <>
      <Navbar />

      <div className="container mt-5">
        <h2>{document.title}</h2>

        <Link to="/evidence" className="btn btn-secondary mb-3">
          Back to Evidence List
        </Link>

        <Link to="/" className="btn btn-outline-primary mb-3 ms-2">
          Dashboard
        </Link>

        <div className="card mt-3">
          <div className="card-header fw-bold">
            Document Information
          </div>
          <div className="card-body">
            <p><strong>File Type:</strong> {document.file_type}</p>
            <p><strong>Status:</strong> {document.status}</p>
          </div>
        </div>

        <div className="card mt-4">
          <div className="card-header fw-bold">
            Extracted Evidence Text
          </div>
          <div className="card-body">
            <pre className="text-wrap">
              {document.extracted_text || 'No text extracted.'}
            </pre>
          </div>
        </div>

        <div className="card mt-4 mb-5">
          <div className="card-header fw-bold">
            Gemini AI Forensic Analysis
          </div>
          <div className="card-body">
            <AnalysisReport text={document.ai_analysis} />
          </div>
        </div>
      </div>
    </>
  )
}

export default EvidenceDetails
