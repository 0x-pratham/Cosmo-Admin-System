import { useEffect, useMemo, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import GenXCodeCertificate, {
  DEFAULT_GENXCODE_RECOGNITION,
} from "@/components/letter/GenXCodeCertificate"
import LoadingButton from "@/components/ui/LoadingButton"
import { getNextCertificateId } from "@/utils/getNextCertificateId"
import { exportCertificatePdf } from "@/utils/exportCertificatePdf"
import { saveCertificateToSupabase } from "@/utils/saveCertificateToSupabase"
import { genxcodeDomains } from "@/data/genxcodeDomains"
import {
  downloadSampleCertificateCsv,
  parseCertificateCsv,
} from "@/utils/parseCertificateCsv"

const CERT_WIDTH = 1123
const CERT_HEIGHT = 794
const DEFAULT_DATE = "January 1st 2027"

function formatDateForPreview(dateString) {
  if (!dateString) return ""
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString)
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(dateString)

  if (Number.isNaN(date.getTime())) return dateString
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
}

async function waitForCertificateRender() {
  if (document.fonts?.ready) await document.fonts.ready
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  await new Promise((r) => setTimeout(r, 180))
}

function bumpCertificateId(id) {
  const match = /^(.*?)(\d+)$/.exec(id)
  if (!match) return `${id}-${Date.now().toString().slice(-4)}`
  const [, prefix, digits] = match
  return `${prefix}${String(Number(digits) + 1).padStart(digits.length, "0")}`
}

function useContainerScale(ref, baseWidth) {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setScale(Math.min(el.clientWidth / baseWidth, 1))
    update()

    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, baseWidth])

  return scale
}

function DashboardNavbar({ onBack }) {
  return (
    <header className="sticky top-0 z-30 border-b border-purple-100/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 md:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-purple-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-[#1b053e] transition hover:bg-purple-50"
          >
            ← Back
          </button>
          <Link to="/" className="flex items-center gap-2.5 text-sm font-bold text-[#1b053e]">
            <img src="/genxcode.svg" alt="GenXCode" className="h-7 w-7 object-contain" />
            <span>Cosmo Admin · GenXCode</span>
          </Link>
        </div>

        <nav className="flex items-center gap-2 text-xs font-semibold">
          <Link to="/admin" className="rounded-xl px-3.5 py-2 text-gray-600 transition hover:bg-purple-50 hover:text-[#1b053e]">
            Admin Hub
          </Link>
          <Link to="/certificates" className="rounded-xl px-3.5 py-2 text-gray-600 transition hover:bg-purple-50 hover:text-[#1b053e]">
            Certificates
          </Link>
          <Link to="/verify" className="rounded-xl bg-[#1b053e] px-3.5 py-2 text-white transition hover:bg-[#3d126b]">
            Verify Doc
          </Link>
        </nav>
      </div>
    </header>
  )
}

function CsvQueueTable({ rows, defaultDate, stats }) {
  if (!rows.length) return null
  const { sent, pending, failed, validTotal } = stats
  const pct = validTotal > 0 ? Math.round((sent / validTotal) * 100) : 0

  return (
    <div className="rounded-[28px] border border-purple-100 bg-white/90 p-6 shadow-xl backdrop-blur-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#1b053e]">CSV Recipient Queue</h3>
          <p className="text-xs text-gray-500">
            Sent: {sent} · Pending: {pending} · Failed: {failed}
          </p>
        </div>
        {validTotal > 0 && (
          <div className="h-2 w-48 overflow-hidden rounded-full bg-purple-100">
            <div className="h-full bg-[#1b053e] transition-all duration-300" style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>

      <div className="max-h-96 overflow-auto rounded-2xl border border-gray-100">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-purple-50/90 text-[11px] uppercase tracking-wider text-[#1b053e]">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Cert ID</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3 text-gray-400">{row.rowNumber}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{row.name || "—"}</td>
                <td className="px-4 py-3 text-gray-600">{row.email || "—"}</td>
                <td className="px-4 py-3 text-gray-600">{row.date || defaultDate}</td>
                <td className="px-4 py-3 font-mono text-[11px] text-gray-500">{row.certificateId || "Auto"}</td>
                <td className="px-4 py-3">
                  {row.status === "sent" && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-700">Sent</span>
                  )}
                  {row.status === "sending" && (
                    <span className="rounded-full bg-indigo-100 px-2.5 py-1 font-semibold text-indigo-700">Sending...</span>
                  )}
                  {row.status === "pending" && (
                    <span className="rounded-full bg-gray-100 px-2.5 py-1 font-semibold text-gray-600">Pending</span>
                  )}
                  {(row.status === "failed" || row.status === "invalid") && (
                    <span title={row.error} className="rounded-full bg-red-100 px-2.5 py-1 font-semibold text-red-700">
                      {row.error || "Failed"}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function GenXCodeDashboard() {
  const navigate = useNavigate()
  const previewRef = useRef(null)
  const fileInputRef = useRef(null)
  const stopBatchRef = useRef(false)
  const scale = useContainerScale(previewRef, CERT_WIDTH)

  const [mode, setMode] = useState("single") // "single" | "csv"
  const [dateMode, setDateMode] = useState("calendar") // "calendar" | "text"
  const [calendarDate, setCalendarDate] = useState("")

  const [formData, setFormData] = useState({
    studentName: "Theodore Charles",
    studentEmail: "",
    domainKey: "arcade_event",
    certificateDate: DEFAULT_DATE,
    recognitionText: DEFAULT_GENXCODE_RECOGNITION,
    startDate: "",
    endDate: "",
  })

  const [certificateId, setCertificateId] = useState("")
  const [isIdEditable, setIsIdEditable] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState(null)

  const [csvFileName, setCsvFileName] = useState("")
  const [csvRows, setCsvRows] = useState([])
  const [csvParseError, setCsvParseError] = useState(null)
  const [isBatchRunning, setIsBatchRunning] = useState(false)
  const [batchActiveRow, setBatchActiveRow] = useState(null)

  useEffect(() => {
    let active = true
    getNextCertificateId(formData.domainKey, "GENX")
      .then((id) => active && !isIdEditable && setCertificateId(id))
      .catch((err) => console.error("CERT ID ERROR:", err))
    return () => { active = false }
  }, [formData.domainKey, isIdEditable])

  const updateField = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }))

  const handleCalendarSelect = (isoDate) => {
    setCalendarDate(isoDate)
    if (isoDate) updateField("certificateDate", formatDateForPreview(isoDate))
  }

  const selectedDomain = genxcodeDomains[formData.domainKey]
  const formattedStartDate = formatDateForPreview(formData.startDate) || formData.startDate
  const formattedEndDate = formatDateForPreview(formData.endDate) || formData.endDate
  const defaultCertificateDate =
    formData.certificateDate.trim() || formattedEndDate || formattedStartDate || DEFAULT_DATE

  const previewTarget = mode === "csv" ? (batchActiveRow ?? csvRows[0]) : null
  const activeStudentName = previewTarget ? previewTarget.name : formData.studentName
  const activeCertificateDate = previewTarget ? (previewTarget.date || defaultCertificateDate) : defaultCertificateDate
  const activeCertificateId = batchActiveRow?.certificateId || certificateId

  const issueCertificate = async ({ studentName, studentEmail, certDate, certId }) => {
    const pdfUrl = await exportCertificatePdf({
      studentName,
      certificateId: certId,
      template: "genxcode",
    })

    await saveCertificateToSupabase({
      certificateId: certId,
      studentName,
      studentEmail,
      domainKey: formData.domainKey,
      domainName: selectedDomain?.domainName ?? "",
      role: selectedDomain?.role ?? "",
      certificateDate: certDate,
      recognitionText: formData.recognitionText.trim() || DEFAULT_GENXCODE_RECOGNITION,
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      pdfUrl,
    })

    const res = await fetch("/api/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "genxcode_certificate",
        studentName,
        studentEmail,
        domainName: selectedDomain?.domainName ?? "",
        role: selectedDomain?.role ?? "",
        certificateDate: certDate,
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        certificateId: certId,
        verificationLink: pdfUrl,
      }),
    })

    const rawText = await res.text()
    let data = {}
    if (rawText) {
      try {
        data = JSON.parse(rawText)
      } catch {
        throw new Error(rawText)
      }
    }

    if (!res.ok || !data.success) {
      throw new Error(
        data.message || `Email API failed (${res.status} ${res.statusText})`
      )
    }
  }

  const handleSingleExport = async () => {
    try {
      setIsExporting(true)
      setExportError(null)
      if (!formData.studentName.trim()) throw new Error("Student name is required.")
      if (!formData.studentEmail.trim()) throw new Error("Student email is required.")
      if (!certificateId.trim()) throw new Error("Certificate ID is required.")

      await waitForCertificateRender()
      await issueCertificate({
        studentName: formData.studentName.trim(),
        studentEmail: formData.studentEmail.trim(),
        certDate: defaultCertificateDate,
        certId: certificateId.trim(),
      })

      alert("GenXCode Certificate Exported & Email Sent Successfully!")
      setCertificateId(await getNextCertificateId(formData.domainKey, "GENX"))
      setIsIdEditable(false)
      setFormData((prev) => ({ ...prev, studentName: "", studentEmail: "" }))
    } catch (err) {
      console.error("CERTIFICATE EXPORT ERROR:", err)
      setExportError(err instanceof Error ? err.message : "Failed to process certificate.")
    } finally {
      setIsExporting(false)
    }
  }

  const handleCsvUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      setCsvParseError(null)
      setCsvFileName(file.name)
      setCsvRows(parseCertificateCsv(await file.text()))
    } catch (err) {
      setCsvRows([])
      setCsvParseError(err instanceof Error ? err.message : "Failed to parse CSV file.")
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const setRowState = (id, patch) =>
    setCsvRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))

  const runBatchSend = async (targetStatuses = ["pending"]) => {
    const queue = csvRows.filter((r) => targetStatuses.includes(r.status))
    if (!queue.length) return

    setIsBatchRunning(true)
    stopBatchRef.current = false
    const usedIds = new Set(csvRows.map((r) => r.certificateId).filter(Boolean))

    try {
      for (const row of queue) {
        if (stopBatchRef.current) break

        let nextId = await getNextCertificateId(formData.domainKey, "GENX")
        while (usedIds.has(nextId)) nextId = bumpCertificateId(nextId)
        usedIds.add(nextId)

        const rowDate = row.date || defaultCertificateDate
        setRowState(row.id, { status: "sending", certificateId: nextId, error: "" })
        setBatchActiveRow({ ...row, date: rowDate, certificateId: nextId })
        await waitForCertificateRender()

        try {
          await issueCertificate({
            studentName: row.name,
            studentEmail: row.email,
            certDate: rowDate,
            certId: nextId,
          })
          setRowState(row.id, { status: "sent", certificateId: nextId, error: "" })
        } catch (err) {
          console.error(`ROW ${row.rowNumber} EXPORT ERROR:`, err)
          setRowState(row.id, {
            status: "failed",
            certificateId: nextId,
            error: err instanceof Error ? err.message : "Failed to send",
          })
        }

        await new Promise((r) => setTimeout(r, 400))
      }

      setCertificateId(await getNextCertificateId(formData.domainKey, "GENX"))
    } finally {
      setBatchActiveRow(null)
      setIsBatchRunning(false)
    }
  }

  const stats = useMemo(() => ({
    sent: csvRows.filter((r) => r.status === "sent").length,
    failed: csvRows.filter((r) => r.status === "failed").length,
    pending: csvRows.filter((r) => r.status === "pending").length,
    validTotal: csvRows.filter((r) => r.status !== "invalid").length,
  }), [csvRows])

  const isBusy = isExporting || isBatchRunning
  const certProps = {
    studentName: activeStudentName,
    certificateDate: activeCertificateDate,
    recognitionText: formData.recognitionText,
    startDate: formattedStartDate,
    endDate: formattedEndDate,
    certificateId: activeCertificateId,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <DashboardNavbar onBack={() => navigate(-1)} />

      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-8 p-4 md:p-8 lg:grid-cols-[440px_minmax(0,1fr)]">
        <section className="h-fit rounded-[28px] border border-purple-100 bg-white/80 p-6 shadow-xl backdrop-blur-xl md:p-8 lg:sticky lg:top-24">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#1b053e]" style={{ fontFamily: '"Times New Roman", serif' }}>
              GenXCode Certificate
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Issue single or bulk CSV appreciation certificates.
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-2xl bg-purple-100/70 p-1">
            {[
              ["single", "Single Issue"],
              ["csv", "Bulk CSV Upload"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                disabled={isBusy}
                onClick={() => setMode(key)}
                className={`rounded-xl py-2.5 text-xs font-semibold transition ${
                  mode === key ? "bg-[#1b053e] text-white shadow" : "text-[#1b053e] hover:bg-white/60"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-5">
            {mode === "single" ? (
              <>
                <div>
                  <label htmlFor="studentName" className="mb-2 block text-sm font-semibold text-gray-700">
                    Student Full Name
                  </label>
                  <input
                    id="studentName"
                    type="text"
                    autoComplete="name"
                    value={formData.studentName}
                    onChange={(e) => updateField("studentName", e.target.value)}
                    disabled={isBusy}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#6828a2] disabled:opacity-60"
                    placeholder="Enter student full name"
                  />
                </div>

                <div>
                  <label htmlFor="studentEmail" className="mb-2 block text-sm font-semibold text-gray-700">
                    Student Email
                  </label>
                  <input
                    id="studentEmail"
                    type="email"
                    autoComplete="email"
                    value={formData.studentEmail}
                    onChange={(e) => updateField("studentEmail", e.target.value)}
                    disabled={isBusy}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#6828a2] disabled:opacity-60"
                    placeholder="student@example.com"
                  />
                </div>
              </>
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-purple-200 bg-purple-50/40 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1b053e]">Upload Student CSV</span>
                  <button
                    type="button"
                    onClick={downloadSampleCertificateCsv}
                    className="text-xs font-semibold text-[#6828a2] underline hover:text-[#1b053e]"
                  >
                    Download Template
                  </button>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Columns: <code>name, email, date</code> (falls back to Default Date if blank).
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleCsvUpload}
                  disabled={isBusy}
                  className="mt-3 block w-full cursor-pointer text-xs text-gray-600 file:mr-3 file:rounded-xl file:border-0 file:bg-[#1b053e] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#3d126b] disabled:opacity-60"
                />
                {csvFileName && (
                  <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs">
                    <span className="truncate font-medium text-gray-700">
                      {csvFileName} ({csvRows.length} rows)
                    </span>
                    {!isBusy && (
                      <button
                        type="button"
                        onClick={() => { setCsvRows([]); setCsvFileName(""); setCsvParseError(null) }}
                        className="ml-2 font-semibold text-red-600 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                )}
                {csvParseError && <p className="mt-2 text-xs font-medium text-red-600">{csvParseError}</p>}
              </div>
            )}

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label htmlFor="certificateDate" className="block text-sm font-semibold text-gray-700">
                  {mode === "csv" ? "Default Certificate Date" : "Certificate Date"}
                </label>
                <div className="inline-flex rounded-lg bg-purple-100/80 p-0.5 text-[11px] font-semibold">
                  {[
                    ["calendar", "Calendar"],
                    ["text", "Custom Text"],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      disabled={isBusy}
                      onClick={() => setDateMode(key)}
                      className={`rounded-md px-2.5 py-1 transition ${
                        dateMode === key ? "bg-[#1b053e] text-white" : "text-[#1b053e] hover:bg-white/60"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {dateMode === "calendar" ? (
                <div className="space-y-2">
                  <input
                    id="certificateDate"
                    type="date"
                    value={calendarDate}
                    onChange={(e) => handleCalendarSelect(e.target.value)}
                    disabled={isBusy}
                    className="w-full cursor-pointer rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#6828a2] disabled:opacity-60"
                  />
                  <p className="text-xs text-gray-500">
                    Formatted on certificate: <span className="font-semibold text-[#1b053e]">{defaultCertificateDate}</span>
                  </p>
                </div>
              ) : (
                <input
                  id="certificateDate"
                  type="text"
                  value={formData.certificateDate}
                  onChange={(e) => updateField("certificateDate", e.target.value)}
                  disabled={isBusy}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#6828a2] disabled:opacity-60"
                  placeholder={DEFAULT_DATE}
                />
              )}
            </div>

            <div>
              <label htmlFor="domainKey" className="mb-2 block text-sm font-semibold text-gray-700">
                Event Track
              </label>
              <select
                id="domainKey"
                value={formData.domainKey}
                onChange={(e) => updateField("domainKey", e.target.value)}
                disabled={isBusy}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#6828a2] disabled:opacity-60"
              >
                <option value="arcade_event">GenXCode Arcade</option>
                <option value="coding_challenge">Rapid Coding Challenge</option>
                <option value="ui_hackathon">UI/UX Design Sprint</option>
              </select>
            </div>

            <div>
              <label htmlFor="recognitionText" className="mb-2 block text-sm font-semibold text-gray-700">
                Recognition Statement
              </label>
              <textarea
                id="recognitionText"
                rows={3}
                value={formData.recognitionText}
                onChange={(e) => updateField("recognitionText", e.target.value)}
                disabled={isBusy}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#6828a2] disabled:opacity-60"
              />
            </div>

            {mode === "single" && (
              <div className="rounded-3xl bg-gradient-to-br from-[#1b053e] to-[#3d126b] p-6 shadow-lg">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.25em] text-[#c7a6f3]">Certificate No.</p>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setIsIdEditable((prev) => !prev)}
                    className="text-[11px] font-semibold text-white hover:text-gray-200 disabled:opacity-60"
                  >
                    {isIdEditable ? "Lock" : "Edit"}
                  </button>
                </div>
                {isIdEditable ? (
                  <input
                    type="text"
                    aria-label="Certificate ID"
                    value={certificateId}
                    onChange={(e) => setCertificateId(e.target.value)}
                    disabled={isBusy}
                    className="mt-3 w-full rounded-lg border border-[#6828a2] bg-[#1b053e] px-3 py-2 text-lg font-bold tracking-[0.1em] text-white outline-none focus:border-[#c7a6f3] disabled:opacity-60"
                  />
                ) : (
                  <p className="mt-3 break-all text-xl font-bold tracking-[0.18em] text-white">
                    {certificateId || "Generating ID..."}
                  </p>
                )}
              </div>
            )}

            {exportError && (
              <div role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {exportError}
              </div>
            )}

            {mode === "single" ? (
              <LoadingButton loading={isExporting} onClick={handleSingleExport}>
                Generate GenXCode Certificate
              </LoadingButton>
            ) : (
              <div className="space-y-3">
                <LoadingButton
                  loading={isBatchRunning}
                  disabled={stats.pending === 0}
                  onClick={() => runBatchSend(["pending"])}
                >
                  {isBatchRunning
                    ? `Sending (${stats.sent}/${stats.validTotal})...`
                    : `Send ${stats.pending} Certificate${stats.pending === 1 ? "" : "s"}`}
                </LoadingButton>

                {isBatchRunning && (
                  <button
                    type="button"
                    onClick={() => { stopBatchRef.current = true }}
                    className="w-full rounded-xl border border-red-200 bg-red-50 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    Stop After Current Certificate
                  </button>
                )}

                {!isBatchRunning && stats.failed > 0 && (
                  <button
                    type="button"
                    onClick={() => runBatchSend(["failed"])}
                    className="w-full rounded-xl border border-amber-300 bg-amber-50 py-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    Retry {stats.failed} Failed Row{stats.failed === 1 ? "" : "s"}
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        <section ref={previewRef} className="min-w-0 space-y-8 overflow-hidden pb-20" style={{ width: "100%", position: "relative" }}>
          <div style={{ width: CERT_WIDTH * scale, height: CERT_HEIGHT * scale, maxWidth: "100%" }}>
            <div style={{ width: CERT_WIDTH, height: CERT_HEIGHT, transform: `scale(${scale})`, transformOrigin: "top left" }}>
              <GenXCodeCertificate {...certProps} />
            </div>
          </div>

          {mode === "csv" && (
            <CsvQueueTable rows={csvRows} defaultDate={defaultCertificateDate} stats={stats} />
          )}

          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "-9999px",
              top: 0,
              width: CERT_WIDTH,
              height: CERT_HEIGHT,
              overflow: "hidden",
              pointerEvents: "none",
            }}
          >
            <div id="certificate-render-target" style={{ width: CERT_WIDTH, height: CERT_HEIGHT }}>
              <GenXCodeCertificate {...certProps} />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}