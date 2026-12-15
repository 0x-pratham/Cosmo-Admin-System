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

function formatIsoDateLabel(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return value
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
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
    [
      "name",
      "student_name",
      "student name",
      "full_name",
      "full name",
      "team name",
      "team_name",
    ].includes(h)
  )
  const emailIdx = headers.findIndex((h) =>
    [
      "email",
      "student_email",
      "student email",
      "mail",
      "members",
      "member",
    ].includes(h)
  )
  const dateIdx = headers.findIndex((h) =>
    ["date", "certificate_date", "certificate date", "event_date"].includes(h)
  )

  if (nameIdx === -1 || emailIdx === -1) {
    throw new Error(
      "CSV header must include Name ('name' or 'Team Name') and Email ('email' or 'Members') columns."
    )
  }

  const rows = lines.slice(1).map((line, index) => {
    const cols = splitCsvLine(line)
    // Preserve exact capitalization from CSV; only collapse accidental double spaces
    const name = (cols[nameIdx] ?? "").replace(/\s+/g, " ").trim()
    const email = (cols[emailIdx] ?? "").trim()
    const rawDate = dateIdx !== -1 ? (cols[dateIdx] ?? "").trim() : ""
    const date = rawDate ? formatIsoDateLabel(rawDate) : ""

    let validationError = ""
    if (!name) {
      validationError = "Missing recipient name"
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
    "Team Name,Members,Date",
    "ALFEJ JAVED INAMDAR,alfejinamdar03@gmail.com,2026-12-06",
    "Aaradhya Shekdar,aaradhya.shek@gmail.com,2026-12-06",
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