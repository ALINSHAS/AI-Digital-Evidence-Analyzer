
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import API from '../api/axios'
import Navbar from '../components/Navbar'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

// AI Analysis Display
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

// Main Evidence Details Component
function EvidenceDetails() {
  const { id } = useParams()

  const [document, setDocument] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)

  // Fetch document details
  useEffect(() => {
    API.get(`documents/${id}/`)
      .then(response => setDocument(response.data))
      .catch(error => console.error('Error:', error))
      .finally(() => setLoading(false))
  }, [id])

  // Clean Markdown formatting
  const cleanMarkdown = (text) => {
    return String(text || '')
      .replace(/!\[(.*?)\]\(.*?\)/g, '$1')
      .replace(/\[(.*?)\]\(.*?\)/g, '$1')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/`(.*?)`/g, '$1')
      .replace(/~~(.*?)~~/g, '$1')
      .trim()
  }

  // Generate PDF Report
  const handleReportDownload = async () => {
    if (!document || downloading) return

    try {
      setDownloading(true)

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      })

      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()

      const margin = 18
      const contentWidth = pageWidth - margin * 2

      let y = 20

      const colors = {
        primary: [24, 50, 90],
        dark: [35, 45, 60],
        muted: [100, 110, 125],
        light: [242, 245, 249],
        border: [220, 225, 232],
        white: [255, 255, 255]
      }

      // Check available page space
      const checkPageSpace = (height = 10) => {
        if (y + height > pageHeight - 22) {
          pdf.addPage()
          y = 22
        }
      }

      // Add headings
      const addHeading = (text, level = 2) => {
        const fontSize = level === 1 ? 17 : level === 2 ? 13 : 11
        const lineHeight = fontSize * 0.5

        pdf.setFont('helvetica', 'bold')
        pdf.setFontSize(fontSize)

        const lines = pdf.splitTextToSize(
          cleanMarkdown(text),
          contentWidth
        )

        checkPageSpace(lines.length * lineHeight + 10)

        pdf.setTextColor(...colors.primary)
        pdf.text(lines, margin, y)

        y += lines.length * lineHeight + 5

        if (level === 2) {
          pdf.setDrawColor(...colors.border)
          pdf.line(margin, y - 2, pageWidth - margin, y - 2)
          y += 3
        }
      }

      // Add paragraphs with automatic wrapping
      const addParagraph = (text) => {
        const cleaned = cleanMarkdown(text)

        if (!cleaned) return

        pdf.setFont('helvetica', 'normal')
        pdf.setFontSize(9.5)
        pdf.setTextColor(...colors.dark)

        const lines = pdf.splitTextToSize(
          cleaned,
          contentWidth - 2
        )

        const lineHeight = 4.8

        lines.forEach(line => {
          checkPageSpace(lineHeight)
          pdf.text(line, margin + 1, y)
          y += lineHeight
        })

        y += 3
      }

      // Add bullet points
      const addBullet = (text, numbered = false) => {
        const cleaned = cleanMarkdown(text)

        if (!cleaned) return

        pdf.setFont('helvetica', 'normal')
        pdf.setFontSize(9.5)
        pdf.setTextColor(...colors.dark)

        const lines = pdf.splitTextToSize(
          cleaned,
          contentWidth - 10
        )

        lines.forEach((line, index) => {
          checkPageSpace(5)

          if (index === 0) {
            pdf.setFont('helvetica', 'bold')
            pdf.text(numbered ? '•' : '–', margin + 2, y)
            pdf.setFont('helvetica', 'normal')
          }

          pdf.text(line, margin + 9, y)
          y += 5
        })

        y += 2
      }

      // Add Markdown tables
      const addTable = (rows) => {
        if (!rows.length) return

        const parsedRows = rows
          .map(row =>
            row.trim()
              .replace(/^\|/, '')
              .replace(/\|$/, '')
              .split('|')
              .map(cell => cleanMarkdown(cell.trim()))
          )
          .filter(row =>
            !row.every(cell => /^:?-{3,}:?$/.test(cell))
          )

        if (parsedRows.length < 2) return

        checkPageSpace(25)

        autoTable(pdf, {
          startY: y,
          head: [parsedRows[0]],
          body: parsedRows.slice(1),
          theme: 'grid',
          tableWidth: 'auto',
          margin: {
            left: margin,
            right: margin,
            top: 22,
            bottom: 22
          },
          styles: {
            font: 'helvetica',
            fontSize: 7,
            cellPadding: 2.5,
            overflow: 'linebreak',
            cellWidth: 'wrap',
            valign: 'top',
            textColor: colors.dark,
            lineColor: colors.border,
            lineWidth: 0.2
          },
          headStyles: {
            fillColor: colors.primary,
            textColor: colors.white,
            fontStyle: 'bold'
          },
          alternateRowStyles: {
            fillColor: colors.light
          },
          horizontalPageBreak: true,
          horizontalPageBreakRepeat: 0,
          rowPageBreak: 'auto'
        })

        y = pdf.lastAutoTable.finalY + 8
      }

      // REPORT COVER
      pdf.setFillColor(...colors.primary)
      pdf.rect(0, 0, pageWidth, 48, 'F')

      pdf.setTextColor(255, 255, 255)
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(17)

      pdf.text(
        'AI DIGITAL EVIDENCE ANALYZER',
        margin,
        19
      )

      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(11)

      pdf.text(
        'DIGITAL EVIDENCE ANALYSIS REPORT',
        margin,
        29
      )

      pdf.setFontSize(8)

      pdf.text(
        'CONFIDENTIAL - PRELIMINARY ANALYSIS',
        margin,
        38
      )

      y = 60

      // DOCUMENT INFORMATION
      addHeading('DOCUMENT INFORMATION', 2)

      const infoRows = [
        ['Document ID', String(document.id)],
        ['Document Title', document.title || 'Not available'],
        ['File Type', document.file_type || 'Not available'],
        ['Processing Status', document.status || 'Not available'],
        [
          'Upload Date',
          document.uploaded_at
            ? new Date(document.uploaded_at).toLocaleString()
            : 'Not available'
        ]
      ]

      autoTable(pdf, {
        startY: y,
        body: infoRows,
        theme: 'grid',
        margin: {
          left: margin,
          right: margin,
          bottom: 22
        },
        styles: {
          font: 'helvetica',
          fontSize: 9,
          cellPadding: 4,
          overflow: 'linebreak',
          valign: 'top',
          lineColor: colors.border,
          textColor: colors.dark
        },
        columnStyles: {
          0: {
            fontStyle: 'bold',
            cellWidth: 43,
            fillColor: colors.light
          },
          1: {
            cellWidth: 'auto'
          }
        }
      })

      y = pdf.lastAutoTable.finalY + 12

      // AI FORENSIC ANALYSIS
      addHeading('AI FORENSIC ANALYSIS REPORT', 1)

      const report = document.ai_analysis || ''

      if (!report.trim()) {
        addParagraph('No AI analysis is available for this document.')
      } else {
        const lines = report.split('\n')
        let index = 0

        while (index < lines.length) {
          const line = lines[index].trim()

          if (!line) {
            index++
            continue
          }

          // Markdown tables
          if (line.startsWith('|')) {
            const tableRows = []

            while (
              index < lines.length &&
              lines[index].trim().startsWith('|')
            ) {
              tableRows.push(lines[index].trim())
              index++
            }

            addTable(tableRows)
            continue
          }

          // Markdown headings
          if (line.startsWith('#')) {
            const level = line.match(/^#+/)[0].length
            const heading = line.replace(/^#+\s*/, '')

            addHeading(heading, Math.min(level, 3))
            index++
            continue
          }

          // Bullet lists
          if (/^[-*+]\s+/.test(line)) {
            addBullet(line.replace(/^[-*+]\s+/, ''))
            index++
            continue
          }

          // Numbered lists
          if (/^\d+[.)]\s+/.test(line)) {
            addBullet(
              line.replace(/^\d+[.)]\s+/, ''),
              true
            )
            index++
            continue
          }

          // Blockquotes
          if (line.startsWith('>')) {
            addParagraph(line.replace(/^>\s*/, ''))
            index++
            continue
          }

          // Normal paragraphs
          addParagraph(line)
          index++
        }
      }

      // EXTRACTED EVIDENCE APPENDIX
      if (document.extracted_text) {
        pdf.addPage()
        y = 22

        addHeading('APPENDIX A: EXTRACTED EVIDENCE TEXT', 1)

        addParagraph(
          'The following text was extracted from the uploaded original evidence. OCR output may contain recognition errors and should be compared with the original file.'
        )

        pdf.setFont('courier', 'normal')
        pdf.setFontSize(8)
        pdf.setTextColor(...colors.dark)

        const evidenceLines = pdf.splitTextToSize(
          document.extracted_text,
          contentWidth
        )

        evidenceLines.forEach(line => {
          checkPageSpace(4)
          pdf.text(line, margin, y)
          y += 4
        })
      }

      // HEADER AND FOOTER ON EVERY PAGE
      const totalPages = pdf.internal.getNumberOfPages()

      for (let page = 1; page <= totalPages; page++) {
        pdf.setPage(page)

        if (page > 1) {
          pdf.setDrawColor(...colors.border)

          pdf.line(
            margin,
            13,
            pageWidth - margin,
            13
          )

          pdf.setFont('helvetica', 'normal')
          pdf.setFontSize(7)
          pdf.setTextColor(...colors.muted)

          pdf.text(
            'AI DIGITAL EVIDENCE ANALYZER',
            margin,
            10
          )
        }

        pdf.setDrawColor(...colors.border)

        pdf.line(
          margin,
          pageHeight - 15,
          pageWidth - margin,
          pageHeight - 15
        )

        pdf.setFont('helvetica', 'normal')
        pdf.setFontSize(8)
        pdf.setTextColor(...colors.muted)

        pdf.text(
          `Document ID: ${document.id}`,
          margin,
          pageHeight - 9
        )

        pdf.text(
          `Page ${page} of ${totalPages}`,
          pageWidth - margin,
          pageHeight - 9,
          { align: 'right' }
        )
      }

      // DOWNLOAD PDF
      pdf.save(`Forensic_Report_${document.id}.pdf`)

    } catch (error) {
      console.error('PDF generation failed:', error)
      alert('Unable to generate PDF report. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  // LOADING
  if (loading) {
    return (
      <>
        <Navbar />
        <p className="container mt-4">Loading...</p>
      </>
    )
  }

  // DOCUMENT NOT FOUND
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

  // PAGE UI
  return (
    <>
      <Navbar />

      <div className="container mt-5 mb-5">

        <h2 className="fw-bold mb-3">
          {document.title}
        </h2>

        <Link to="/evidence" className="btn btn-secondary mb-3">
          Back to Evidence List
        </Link>

        <Link to="/" className="btn btn-outline-primary mb-3 ms-2">
          Dashboard
        </Link>

        <button
          className="btn btn-success mb-3 ms-2"
          onClick={handleReportDownload}
          disabled={downloading}
        >
          {downloading
            ? 'Generating PDF...'
            : 'Download PDF Report'}
        </button>

        {/* DOCUMENT INFORMATION */}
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

        {/* EXTRACTED EVIDENCE TEXT */}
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

        {/* AI FORENSIC ANALYSIS */}
        <div className="card mt-4 mb-5 shadow-sm">
          <div className="card-header fw-bold">
            AI Forensic Analysis Report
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
