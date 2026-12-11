
const checkPageSpace = (height = 10) => {
  if (y + height > pageHeight - 22) {
    pdf.addPage()
    y = 22
  }
}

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
