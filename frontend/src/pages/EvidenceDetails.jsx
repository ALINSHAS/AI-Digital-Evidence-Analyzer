
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import API from '../api/axios'
import Navbar from '../components/Navbar'

function AnalysisReport({ text }) {
  if (!text) return <p>No AI analysis available.</p>

  return (
    <div className="analysis-report">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h3 className="mt-4 mb-3 text-primary">{children}</h3>
          ),
          h2: ({ children }) => (
            <h4 className="mt-4 mb-3 border-bottom pb-2">{children}</h4>
          ),
          h3: ({ children }) => (
            <h5 className="mt-3 mb-2">{children}</h5>
          ),
          strong: ({ children }) => (
            <strong className="text-dark fw-bold">{children}</strong>
          ),
          table: ({ children }) => (
            <div className="table-responsive my-3">
              <table className="table table-bordered table-striped table-hover">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="table-primary">{children}</th>
          ),
          li: ({ children }) => (
            <li className="mb-2">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-start border-4 ps-3 py-2 my-3 bg-light">
              {children}
            </blockquote>
          ),
        }}
      >
        {text}
      </ReactMarkdown>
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

  if (loading) {
    return <p className="container mt-4">Loading...</p>
  }

  if (!document) {
    return (
      <>
        <Navbar />
        <div className="container mt-4">
          Document not found.
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />

      <div className="container mt-5 mb-5">

        <h2 className="fw-bold mb-3">{document.title}</h2>

        <Link to="/evidence" className="btn btn-secondary mb-3">
          Back to Evidence List
        </Link>

        <Link to="/" className="btn btn-outline-primary mb-3 ms-2">
          Dashboard
        </Link>

        {/* Document Information */}
        <div className="card mt-3 shadow-sm">
          <div className="card-header fw-bold">
            Document Information
          </div>

          <div className="card-body">
            <p>
              <strong>File Type:</strong> {document.file_type}
            </p>

            <p>
              <strong>Status:</strong> {document.status}
            </p>

            <p>
              <strong>Uploaded:</strong>{' '}
              {new Date(document.uploaded_at).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Extracted Text */}
        <div className="card mt-4 shadow-sm">
          <div className="card-header fw-bold">
            Extracted Evidence Text
          </div>

          <div className="card-body">
            {document.extracted_text ? (
              <div
                className="evidence-text"
                style={{
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                  lineHeight: '1.8',
                  fontFamily: 'Arial, sans-serif',
                  backgroundColor: '#f8f9fa',
                  padding: '20px',
                  borderRadius: '8px'
                }}
              >
                {document.extracted_text}
              </div>
            ) : (
              <p className="text-muted">
                No text extracted from this document.
              </p>
            )}
          </div>
        </div>

        {/* Gemini AI Analysis */}
        <div className="card mt-4 mb-5 shadow-sm">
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
