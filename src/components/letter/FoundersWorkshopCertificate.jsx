import React, { memo } from "react"

export const DEFAULT_FOUNDERS_WORKSHOP_RECOGNITION =
  'IN RECOGNITION OF ACTIVE PARTICIPATION AND ENGAGEMENT AT THE FOUNDER\'S WORKSHOP ON AI, CYBER SECURITY & VERSION CONTROL LED BY MR. PRATHAMESH BHIL, ORGANIZED BY GENXCODE IN COLLABORATION WITH HACK2SKILL AND GOOGLE FOR DEVELOPERS.'

const INK_BLACK = "#000000"
const ACCENT_PURPLE = "#5f2295"
const BORDER_COLOR = "#4A4E57"
const INNER_FRAME_BORDER = "1px solid rgba(95, 34, 149, 0.25)"
const BORDER_RULE = "1px solid rgba(0, 0, 0, 0.65)"
const BORDER_TRACK_STYLE = { backgroundColor: "rgba(74, 78, 87, 0.55)" }
const GENXCODE_LOGO_SRC = "/genxcode.svg"

const FONT_CINZEL = { fontFamily: "'Cinzel', 'Cormorant Garamond', Georgia, serif", color: INK_BLACK }
const FONT_SERIF = { fontFamily: "'Cormorant Garamond', Georgia, serif", color: INK_BLACK }
const FONT_SCRIPT = { fontFamily: "'Great Vibes', cursive", color: INK_BLACK }
const FONT_MONO = { fontFamily: "'IBM Plex Mono', monospace", color: INK_BLACK }

const CORNER_TRANSFORMS = [
  { key: "tl", style: { top: 0, left: 0 } },
  { key: "tr", style: { top: 0, right: 0, transform: "scaleX(-1)" } },
  { key: "bl", style: { bottom: 0, left: 0, transform: "scaleY(-1)" } },
  { key: "br", style: { bottom: 0, right: 0, transform: "scale(-1, -1)" } },
]

const CornerFlourish = memo(function CornerFlourish() {
  return (
    <svg
      viewBox="0 0 180 180"
      width="144"
      height="144"
      className="block h-36 w-36 pointer-events-none select-none"
      fill="none"
      aria-hidden="true"
    >
      <path d="M14 166V26C14 19.3726 19.3726 14 26 14H166" stroke={BORDER_COLOR} strokeWidth="1.5" />
      <path d="M20 160V31C20 25.4772 24.4772 21 30 21H160" stroke={ACCENT_PURPLE} strokeWidth="0.8" opacity="0.55" />
      <circle cx="24" cy="24" r="5" stroke={BORDER_COLOR} strokeWidth="1.25" />
      <circle cx="24" cy="24" r="1.8" fill={ACCENT_PURPLE} />
      <path
        d="M28 24C44 10 68 12 78 26C86 37 76 50 64 46C55 43 54 32 62 29"
        stroke={BORDER_COLOR}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M24 28C10 44 12 68 26 78C37 86 50 76 46 64C43 55 32 54 29 62"
        stroke={BORDER_COLOR}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M34 34C52 34 68 46 72 64C75 77 65 88 55 83C48 80 48 70 55 68"
        stroke={BORDER_COLOR}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M34 34C34 52 46 68 64 72C77 75 88 65 83 55C80 48 70 48 68 55"
        stroke={BORDER_COLOR}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M84 14C96 8 110 10 116 18C120 23 114 28 109 25"
        stroke={BORDER_COLOR}
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      <path
        d="M14 84C8 96 10 110 18 116C23 120 28 114 25 109"
        stroke={BORDER_COLOR}
        strokeWidth="1.05"
        strokeLinecap="round"
      />
    </svg>
  )
})

const CenterScrollDivider = memo(function CenterScrollDivider({ vertical = false }) {
  if (vertical) {
    return (
      <svg
        viewBox="0 0 24 120"
        width="20"
        height="96"
        className="h-24 w-5 pointer-events-none select-none"
        fill="none"
        aria-hidden="true"
      >
        <path d="M12 4L9 12H15L12 4Z" fill={BORDER_COLOR} opacity="0.85" />
        <line x1="12" y1="12" x2="12" y2="42" stroke={BORDER_COLOR} strokeWidth="1.1" />
        <path d="M12 42C6 46 6 54 12 58C18 54 18 46 12 42Z" stroke={BORDER_COLOR} strokeWidth="1.1" />
        <path d="M12 78C6 74 6 66 12 62C18 66 18 74 12 78Z" stroke={BORDER_COLOR} strokeWidth="1.1" />
        <line x1="12" y1="78" x2="12" y2="108" stroke={BORDER_COLOR} strokeWidth="1.1" />
        <path d="M12 116L9 108H15L12 116Z" fill={BORDER_COLOR} opacity="0.85" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 180 28"
      width="144"
      height="28"
      className="h-7 w-36 pointer-events-none select-none"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="3.2" stroke={BORDER_COLOR} strokeWidth="1.15" />
      <line x1="18" y1="14" x2="62" y2="14" stroke={BORDER_COLOR} strokeWidth="1.1" />
      <path d="M62 14C70 5 84 6 88 14C84 22 70 23 62 14Z" stroke={BORDER_COLOR} strokeWidth="1.1" />
      <path d="M118 14C110 5 96 6 92 14C96 22 110 23 118 14Z" stroke={BORDER_COLOR} strokeWidth="1.1" />
      <circle cx="90" cy="14" r="2" fill={ACCENT_PURPLE} opacity="0.85" />
      <line x1="118" y1="14" x2="162" y2="14" stroke={BORDER_COLOR} strokeWidth="1.1" />
      <circle cx="166" cy="14" r="3.2" stroke={BORDER_COLOR} strokeWidth="1.15" />
    </svg>
  )
})

function BorderTrack({ orientation, positionStyle }) {
  const isVertical = orientation === "vertical"
  return (
    <div
      className={`pointer-events-none z-[2] flex items-center justify-center ${
        isVertical ? "flex-col inset-y-28" : "inset-x-28"
      }`}
      style={{ position: "absolute", ...positionStyle }}
    >
      <div className={isVertical ? "w-[1px] flex-1" : "h-[1px] flex-1"} style={BORDER_TRACK_STYLE} />
      <div className={isVertical ? "my-3" : "mx-3"}>
        <CenterScrollDivider vertical={isVertical} />
      </div>
      <div className={isVertical ? "w-[1px] flex-1" : "h-[1px] flex-1"} style={BORDER_TRACK_STYLE} />
    </div>
  )
}

function resolveCertificateDate({ certificateDate, startDate, endDate }) {
  const trimmed = certificateDate?.trim()
  if (trimmed) return trimmed
  if (startDate && endDate && startDate !== endDate) return `${startDate} – ${endDate}`
  return endDate || startDate || "December 2026"
}

function getNameFontSize(name) {
  if (name.length > 34) return "38px"
  if (name.length > 26) return "44px"
  return "50px"
}

function FoundersWorkshopCertificate({
  studentName = "Recipient Name",
  certificateDate = "",
  recognitionText = "",
  startDate = "",
  endDate = "",
  certificateId = "",
  signatureSrc = "/prathamsign.png",
  signatoryLabel = "Mr. Prathamesh Bhil · Founder, GenXCode",
  certificateRef = null,
}) {
  const displayName = studentName?.trim() || "Recipient Name"
  const displayDate = resolveCertificateDate({ certificateDate, startDate, endDate })
  const recognitionStatement = recognitionText?.trim() || DEFAULT_FOUNDERS_WORKSHOP_RECOGNITION

  return (
    <div
      ref={certificateRef}
      className="relative h-full w-full overflow-hidden select-none"
      style={{
        backgroundColor: "#FAF8F2",
        backgroundImage:
          "radial-gradient(circle at 50% 45%, rgba(255,253,248,0.92) 0%, rgba(244,239,227,0.72) 100%)",
      }}
    >
      {/* Subtle Inner Frame Hairline */}
      <div
        className="pointer-events-none absolute inset-6 z-[1]"
        style={{ border: INNER_FRAME_BORDER }}
        aria-hidden="true"
      />

      {/* GenXCode Watermark Layer */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center"
        aria-hidden="true"
      >
        <img
          data-cert-logo="watermark"
          src={GENXCODE_LOGO_SRC}
          alt=""
          decoding="sync"
          className="h-auto w-[440px] object-contain opacity-[0.08] grayscale"
        />
      </div>

      {/* Frame Borders */}
      <BorderTrack orientation="horizontal" positionStyle={{ top: "13px" }} />
      <BorderTrack orientation="horizontal" positionStyle={{ bottom: "13px" }} />
      <BorderTrack orientation="vertical" positionStyle={{ left: "13px" }} />
      <BorderTrack orientation="vertical" positionStyle={{ right: "13px" }} />

      {/* 4 Ornate Corner Flourishes */}
      {CORNER_TRANSFORMS.map(({ key, style }) => (
        <div
          key={key}
          className="pointer-events-none z-[2] h-36 w-36"
          style={{ position: "absolute", ...style }}
        >
          <CornerFlourish />
        </div>
      ))}

      {/* Main Certificate Content */}
      <div className="relative z-10 flex h-full w-full flex-col justify-between px-20 pb-12 pt-10">
        <div className="flex h-28 items-center justify-between">
          <div className="flex h-28 w-48 items-start justify-start">
            <img
              data-cert-logo="genxcode"
              src={GENXCODE_LOGO_SRC}
              alt="GenXCode"
              decoding="sync"
              className="h-24 w-auto max-w-[176px] object-contain"
            />
          </div>

          <div className="flex h-28 w-48 items-center justify-end">
            <img
              data-cert-logo="hack2skill"
              src="/Hack2Skill.jpg"
              alt="Hack2Skill"
              decoding="sync"
              className="max-h-24 max-w-full object-contain"
            />
          </div>
        </div>

        <div className="my-auto px-8 text-center">
          <h1
            className="text-[52px] font-bold uppercase leading-tight tracking-[0.08em]"
            style={FONT_CINZEL}
          >
            CERTIFICATE
          </h1>
          <p
            className="mt-1 text-[30px] font-semibold uppercase tracking-[0.14em]"
            style={FONT_CINZEL}
          >
            OF APPRECIATION
          </p>

          <p
            className="mt-7 text-[14px] font-semibold uppercase tracking-[0.18em]"
            style={FONT_CINZEL}
          >
            PRESENTED TO
          </p>

          <div className="mx-auto mt-3 max-w-md pb-2" style={{ borderBottom: BORDER_RULE }}>
            <div
              className="px-2 font-bold leading-snug"
              style={{ ...FONT_SCRIPT, fontSize: getNameFontSize(displayName) }}
            >
              {displayName}
            </div>
          </div>

          <p
            className="mx-auto mt-6 max-w-3xl text-[14px] font-semibold uppercase leading-relaxed tracking-[0.12em]"
            style={FONT_SERIF}
          >
            {recognitionStatement}
          </p>

          <p
            className="mt-2.5 text-[11px] font-bold uppercase tracking-[0.22em]"
            style={FONT_MONO}
          >
            TRACKS: AI · CYBER SECURITY · VERSION CONTROL
          </p>

          {certificateId ? (
            <p
              className="mt-2 text-xs font-semibold uppercase tracking-[0.2em]"
              style={FONT_MONO}
            >
              ID: {certificateId}
            </p>
          ) : null}
        </div>

        <div className="mx-auto grid w-full max-w-2xl grid-cols-2 items-end gap-24 pt-2 text-center">
          <div className="flex flex-col items-center justify-end">
            <div className="pb-1.5 text-[22px] font-bold" style={FONT_SERIF}>
              {displayDate}
            </div>
            <div className="w-full pt-1.5" style={{ borderTop: BORDER_RULE }}>
              <span className="text-base font-semibold tracking-wide" style={FONT_SERIF}>
                Date
              </span>
            </div>
          </div>

          <div className="relative flex flex-col items-center justify-end">
            <div
              className="pointer-events-none absolute -left-12 bottom-1 hidden h-12 w-[1px] sm:block"
              style={{ backgroundColor: "rgba(0, 0, 0, 0.18)" }}
              aria-hidden="true"
            />
            <div className="flex h-16 items-end justify-center overflow-visible">
              {signatureSrc ? (
                <img
                  src={signatureSrc}
                  alt={signatoryLabel}
                  decoding="sync"
                  className="max-h-[76px] max-w-[220px] translate-y-1.5 object-contain opacity-90 mix-blend-multiply"
                />
              ) : null}
            </div>
            <div className="w-full pt-1.5" style={{ borderTop: BORDER_RULE }}>
              <span className="text-base font-semibold tracking-wide" style={FONT_SERIF}>
                {signatoryLabel}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default memo(FoundersWorkshopCertificate)