import React from "react"

export const DEFAULT_GENXCODE_RECOGNITION =
  'IN RECOGNITION OF VALUABLE CONTRIBUTION AT "PROMPTWARS X TAKE OFF WITH GENXCODE" TECH FEST, A 12-HRS HACKATHON IN COLLABORATION WITH HACK2SKILL AND GOOGLE FOR DEVELOPERS.'

function CornerFlourish({ style = {} }) {
  return (
    <svg
      viewBox="0 0 180 180"
      width="144"
      height="144"
      style={{
        display: "block",
        width: "144px",
        height: "144px",
        color: "#6D7075",
        pointerEvents: "none",
        userSelect: "none",
        ...style,
      }}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 166V26C14 19.3726 19.3726 14 26 14H166"
        stroke="#6D7075"
        strokeWidth="1.4"
      />
      <path
        d="M20 160V31C20 25.4772 24.4772 21 30 21H160"
        stroke="#6D7075"
        strokeWidth="0.75"
        opacity="0.8"
      />
      <circle cx="24" cy="24" r="5" stroke="#6D7075" strokeWidth="1.25" />
      <circle cx="24" cy="24" r="1.8" fill="#6D7075" />
      <path
        d="M28 24C44 10 68 12 78 26C86 37 76 50 64 46C55 43 54 32 62 29"
        stroke="#6D7075"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M24 28C10 44 12 68 26 78C37 86 50 76 46 64C43 55 32 54 29 62"
        stroke="#6D7075"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M34 34C52 34 68 46 72 64C75 77 65 88 55 83C48 80 48 70 55 68"
        stroke="#6D7075"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M34 34C34 52 46 68 64 72C77 75 88 65 83 55C80 48 70 48 68 55"
        stroke="#6D7075"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M84 14C96 8 110 10 116 18C120 23 114 28 109 25"
        stroke="#6D7075"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      <path
        d="M14 84C8 96 10 110 18 116C23 120 28 114 25 109"
        stroke="#6D7075"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
    </svg>
  )
}

function CenterScrollDivider({ vertical = false }) {
  if (vertical) {
    return (
      <svg
        viewBox="0 0 24 120"
        width="20"
        height="96"
        style={{ width: "20px", height: "96px", pointerEvents: "none", userSelect: "none" }}
        fill="none"
        aria-hidden="true"
      >
        <path d="M12 4L9 12H15L12 4Z" fill="#6D7075" opacity="0.85" />
        <line x1="12" y1="12" x2="12" y2="42" stroke="#6D7075" strokeWidth="1.1" />
        <path
          d="M12 42C6 46 6 54 12 58C18 54 18 46 12 42Z"
          stroke="#6D7075"
          strokeWidth="1.1"
        />
        <path
          d="M12 78C6 74 6 66 12 62C18 66 18 74 12 78Z"
          stroke="#6D7075"
          strokeWidth="1.1"
        />
        <line x1="12" y1="78" x2="12" y2="108" stroke="#6D7075" strokeWidth="1.1" />
        <path d="M12 116L9 108H15L12 116Z" fill="#6D7075" opacity="0.85" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 180 28"
      width="144"
      height="28"
      style={{ width: "144px", height: "28px", pointerEvents: "none", userSelect: "none" }}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="3.2" stroke="#6D7075" strokeWidth="1.15" />
      <line x1="18" y1="14" x2="62" y2="14" stroke="#6D7075" strokeWidth="1.1" />
      <path
        d="M62 14C70 5 84 6 88 14C84 22 70 23 62 14Z"
        stroke="#6D7075"
        strokeWidth="1.1"
      />
      <path
        d="M118 14C110 5 96 6 92 14C96 22 110 23 118 14Z"
        stroke="#6D7075"
        strokeWidth="1.1"
      />
      <circle cx="90" cy="14" r="2" fill="#6D7075" opacity="0.85" />
      <line x1="118" y1="14" x2="162" y2="14" stroke="#6D7075" strokeWidth="1.1" />
      <circle cx="166" cy="14" r="3.2" stroke="#6D7075" strokeWidth="1.15" />
    </svg>
  )
}

function resolveCertificateDate({ certificateDate, startDate, endDate }) {
  if (certificateDate?.trim()) {
    return certificateDate.trim()
  }
  if (startDate && endDate && startDate !== endDate) {
    return `${startDate} – ${endDate}`
  }
  return endDate || startDate || "January 1st 2027"
}

export default function GenXCodeCertificate({
  studentName = "Theodore Charles",
  certificateDate = "",
  recognitionText = "",
  startDate = "",
  endDate = "",
  certificateId = "",
  signatureSrc = "/prathamsign.png",
  signatoryLabel = "Founder, GenXCode",
  certificateRef = null,
}) {
  const displayName = studentName?.trim() || "Theodore Charles"
  const displayDate = resolveCertificateDate({
    certificateDate,
    startDate,
    endDate,
  })
  const recognitionStatement =
    recognitionText?.trim() || DEFAULT_GENXCODE_RECOGNITION

  return (
    <div
      ref={certificateRef}
      className="relative w-full h-full overflow-hidden select-none"
      style={{
        backgroundColor: "#FAF8F2",
        backgroundImage:
          "radial-gradient(circle at 50% 45%, rgba(255,253,248,0.85) 0%, rgba(244,239,227,0.65) 100%)",
      }}
    >
      {/* Top & Bottom Horizontal Border Lines + Center Scrolls */}
      <div className="flex items-center justify-center absolute top-[13px] inset-x-28 pointer-events-none">
        <div className="flex-1 h-[1px]" style={{ backgroundColor: "rgba(109, 112, 117, 0.6)" }} />
        <div className="mx-3">
          <CenterScrollDivider />
        </div>
        <div className="flex-1 h-[1px]" style={{ backgroundColor: "rgba(109, 112, 117, 0.6)" }} />
      </div>

      <div className="flex items-center justify-center absolute bottom-[13px] inset-x-28 pointer-events-none">
        <div className="flex-1 h-[1px]" style={{ backgroundColor: "rgba(109, 112, 117, 0.6)" }} />
        <div className="mx-3">
          <CenterScrollDivider />
        </div>
        <div className="flex-1 h-[1px]" style={{ backgroundColor: "rgba(109, 112, 117, 0.6)" }} />
      </div>

      {/* Left & Right Vertical Border Lines + Center Scrolls */}
      <div className="flex flex-col items-center justify-center absolute left-[13px] inset-y-28 pointer-events-none">
        <div className="flex-1 w-[1px]" style={{ backgroundColor: "rgba(109, 112, 117, 0.6)" }} />
        <div className="my-3">
          <CenterScrollDivider vertical />
        </div>
        <div className="flex-1 w-[1px]" style={{ backgroundColor: "rgba(109, 112, 117, 0.6)" }} />
      </div>

      <div className="flex flex-col items-center justify-center absolute right-[13px] inset-y-28 pointer-events-none">
        <div className="flex-1 w-[1px]" style={{ backgroundColor: "rgba(109, 112, 117, 0.6)" }} />
        <div className="my-3">
          <CenterScrollDivider vertical />
        </div>
        <div className="flex-1 w-[1px]" style={{ backgroundColor: "rgba(109, 112, 117, 0.6)" }} />
      </div>

      {/* 4 Ornate Corner Flourishes in wrapper divs so html2canvas flips cleanly */}
      <div style={{ position: "absolute", top: 0, left: 0, width: 144, height: 144 }}>
        <CornerFlourish />
      </div>
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: 144,
          height: 144,
          transform: "scaleX(-1)",
        }}
      >
        <CornerFlourish />
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: 144,
          height: 144,
          transform: "scaleY(-1)",
        }}
      >
        <CornerFlourish />
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          right: 0,
          width: 144,
          height: 144,
          transform: "scale(-1, -1)",
        }}
      >
        <CornerFlourish />
      </div>

      {/* Main Certificate Content */}
      <div className="relative z-10 h-full w-full px-20 pt-10 pb-12 flex flex-col justify-between">
        {/* Top Row: Aligned on One Line with GenXCode Kept Up */}
        <div className="flex items-center justify-between h-28">
          <div className="w-48 h-28 flex items-start justify-start">
            <img
              data-cert-logo="genxcode"
              src="/genxcode.svg"
              alt="GenXCode"
              style={{
                height: "96px",
                width: "auto",
                maxWidth: "176px",
                objectFit: "contain",
              }}
            />
          </div>

          <div className="w-48 h-28 flex items-center justify-end">
            <img
              data-cert-logo="hack2skill"
              src="/Hack2Skill.jpg"
              alt="Hack2Skill"
              style={{
                maxHeight: "96px",
                maxWidth: "100%",
                objectFit: "contain",
              }}
            />
          </div>
        </div>

        {/* Center Block: Title, Recipient, Recognition Statement */}
        <div className="text-center my-auto px-8">
          <h1
            className="text-[54px] font-semibold tracking-[0.08em] leading-tight uppercase"
            style={{ color: "#0A162B", fontFamily: "'Cinzel', 'Cormorant Garamond', Georgia, serif" }}
          >
            CERTIFICATE
          </h1>
          <p
            className="text-[32px] font-medium tracking-[0.14em] mt-1 uppercase"
            style={{ color: "#0A162B", fontFamily: "'Cinzel', 'Cormorant Garamond', Georgia, serif" }}
          >
            OF APPRECIATION
          </p>

          <p
            className="text-[15px] tracking-[0.18em] uppercase mt-8"
            style={{ color: "#1A2740", fontFamily: "'Cinzel', Georgia, serif" }}
          >
            THIS CERTIFICATE IS PRESENTED TO
          </p>

          <div
            className="max-w-md mx-auto mt-4 pb-2"
            style={{ borderBottom: "1px solid rgba(90, 94, 102, 0.7)" }}
          >
            <div
              className="text-[52px] leading-snug px-2"
              style={{ color: "#121926", fontFamily: "'Great Vibes', cursive" }}
            >
              {displayName}
            </div>
          </div>

          <p
            className="max-w-3xl mx-auto text-[14px] leading-relaxed tracking-[0.13em] uppercase mt-7"
            style={{ color: "#1A2740", fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            {recognitionStatement}
          </p>

          {certificateId ? (
            <p
              className="text-xs tracking-[0.2em] uppercase mt-3"
              style={{ color: "#5A5E66", fontFamily: "'IBM Plex Mono', monospace" }}
            >
              ID: {certificateId}
            </p>
          ) : null}
        </div>

        {/* Bottom Row: Date & Signature */}
        <div className="grid grid-cols-2 gap-24 max-w-2xl w-full mx-auto pt-2 text-center">
          <div className="flex flex-col items-center justify-end">
            <div
              className="text-[22px] pb-1.5"
              style={{ color: "#162238", fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              {displayDate}
            </div>
            <div
              className="w-full pt-1.5"
              style={{ borderTop: "1px solid rgba(90, 94, 102, 0.7)" }}
            >
              <span
                className="text-base tracking-wide"
                style={{ color: "#1A2740", fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Date
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-end">
            <div className="h-16 flex items-end justify-center overflow-visible">
              {signatureSrc ? (
                <img
                  src={signatureSrc}
                  alt={signatoryLabel}
                  style={{
                    maxHeight: "76px",
                    maxWidth: "220px",
                    transform: "translateY(6px)",
                    objectFit: "contain",
                    opacity: 0.9,
                    mixBlendMode: "multiply",
                  }}
                />
              ) : null}
            </div>
            <div
              className="w-full pt-1.5"
              style={{ borderTop: "1px solid rgba(90, 94, 102, 0.7)" }}
            >
              <span
                className="text-base tracking-wide"
                style={{ color: "#1A2740", fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                {signatoryLabel}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}