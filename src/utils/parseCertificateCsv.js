const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function splitCsvLine(line) {
  const cells = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === "," && !inQuotes) {
      cells.push(current.trim())
      current = ""
    } else {
      current += char
    }
  }

  cells.push(current.trim())
  return cells
}

export function parseCertificateCsv(csvText) {
  const lines = csvText
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length < 2) {
    throw new Error("CSV must include a header row and at least one student row.")
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase())
  const nameIdx = headers.findIndex((h) =>
    ["name", "student_name", "student name", "full_name", "full name"].includes(h)
  )
  const emailIdx = headers.findIndex((h) =>
    ["email", "student_email", "student email", "mail"].includes(h)
  )
  const dateIdx = headers.findIndex((h) =>
    ["date", "certificate_date", "certificate date", "event_date"].includes(h)
  )

  if (nameIdx === -1 || emailIdx === -1) {
    throw new Error(
      "CSV header must include 'name' and 'email' columns (and optional 'date')."
    )
  }

  const rows = lines.slice(1).map((line, index) => {
    const cols = splitCsvLine(line)
    const name = (cols[nameIdx] ?? "").trim()
    const email = (cols[emailIdx] ?? "").trim()
    const date = dateIdx !== -1 ? (cols[dateIdx] ?? "").trim() : ""

    let validationError = ""
    if (!name) {
      validationError = "Missing student name"
    } else if (!email || !EMAIL_REGEX.test(email)) {
      validationError = "Invalid or missing email"
    }

    return {
      id: `row-${index + 2}`,
      rowNumber: index + 2,
      name,
      email,
      date,
      status: validationError ? "invalid" : "pending",
      certificateId: "",
      error: validationError,
    }
  })

  if (rows.length === 0) {
    throw new Error("No student records found in the CSV file.")
  }

  return rows
}

export function downloadSampleCertificateCsv() {
  const sample = [
    "name,email,date",
    "Theodore Charles,theodore@example.com,January 1st 2027",
    "Aarav Sharma,aarav@example.com,December 7, 2026",
  ].join("\n")

  const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = "genxcode-certificates-template.csv"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}