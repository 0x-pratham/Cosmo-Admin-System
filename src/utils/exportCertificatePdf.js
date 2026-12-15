import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import { supabase } from "@/lib/supabase"
import { prepareCloneForHtml2Canvas } from "@/utils/pdfCaptureCompat"

const CERT_WIDTH = 1123
const CERT_HEIGHT = 794
const HD_SCALE = 4

async function rasterizeSvgToPngDataUrl(url, size = 512) {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      try {
        const ratio =
          img.naturalWidth && img.naturalHeight
            ? img.naturalWidth / img.naturalHeight
            : 1
        const w = ratio >= 1 ? size : Math.round(size * ratio)
        const h = ratio >= 1 ? Math.round(size / ratio) : size

        const canvas = document.createElement("canvas")
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext("2d")
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = "high"
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL("image/png"))
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = url
  })
}

async function waitForImagesLoaded(container) {
  const imgs = Array.from(container.querySelectorAll("img"))
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve()
      return new Promise((resolve) => {
        img.addEventListener("load", resolve, { once: true })
        img.addEventListener("error", resolve, { once: true })
      })
    })
  )
}

export async function exportCertificatePdf({ studentName, certificateId }) {
  const sourceNode = document.getElementById("certificate-render-target")

  if (!sourceNode) {
    throw new Error("Certificate preview not found on the page.")
  }

  if (document.fonts?.ready) {
    await document.fonts.ready
  }

  const genxLogoPng = await rasterizeSvgToPngDataUrl("/genxcode.svg", 512)

  // Stage an unclipped full-size node in the DOM so html2canvas sees all 4 corners & logos
  const stage = document.createElement("div")
  stage.style.cssText = `
    position: fixed;
    left: 0;
    top: 0;
    width: ${CERT_WIDTH}px;
    height: ${CERT_HEIGHT}px;
    opacity: 0;
    pointer-events: none;
    z-index: -9999;
    overflow: visible;
  `

  const captureTarget = sourceNode.cloneNode(true)
  captureTarget.id = "certificate-hd-capture"
  captureTarget.style.width = `${CERT_WIDTH}px`
  captureTarget.style.height = `${CERT_HEIGHT}px`
  captureTarget.style.overflow = "hidden"

  const logoImg = captureTarget.querySelector('img[src="/genxcode.svg"], [data-cert-logo="genxcode"]')
  if (logoImg && genxLogoPng) {
    logoImg.removeAttribute("srcset")
    logoImg.src = genxLogoPng
  }

  stage.appendChild(captureTarget)
  document.body.appendChild(stage)

  try {
    await waitForImagesLoaded(captureTarget)
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))

    const canvas = await html2canvas(captureTarget, {
      scale: HD_SCALE,
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: "#FAF8F2",
      width: CERT_WIDTH,
      height: CERT_HEIGHT,
      windowWidth: CERT_WIDTH,
      windowHeight: CERT_HEIGHT,
      onclone: (clonedDoc) => {
        prepareCloneForHtml2Canvas(clonedDoc, captureTarget, "certificate-hd-capture")

        const clonedRoot = clonedDoc.getElementById("certificate-hd-capture")
        if (!clonedRoot) return

        clonedRoot.style.setProperty("background-color", "#FAF8F2", "important")
        if (clonedRoot.firstElementChild) {
          clonedRoot.firstElementChild.style.setProperty("background-color", "#FAF8F2", "important")
        }

        const extraProps = [
          "border-top-color",
          "border-right-color",
          "border-bottom-color",
          "border-left-color",
          "outline-color",
          "text-decoration-color",
        ]

        const origEls = [captureTarget, ...captureTarget.querySelectorAll("*")]
        const cloneEls = [clonedRoot, ...clonedRoot.querySelectorAll("*")]

        cloneEls.forEach((el, idx) => {
          const orig = origEls[idx] || el
          const computed = window.getComputedStyle(orig)

          extraProps.forEach((prop) => {
            const val = computed.getPropertyValue(prop)
            if (val && (val.includes("oklch") || val.includes("oklab"))) {
              el.style.setProperty(prop, "rgba(90, 94, 102, 0.7)", "important")
            }
          })

          const shadow = computed.getPropertyValue("box-shadow")
          if (shadow && (shadow.includes("oklch") || shadow.includes("oklab"))) {
            el.style.setProperty("box-shadow", "none", "important")
          }
        })
      },
    })

    const imgData = canvas.toDataURL("image/png", 1.0)

    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: [CERT_WIDTH, CERT_HEIGHT],
      compress: false,
    })

    pdf.addImage(imgData, "PNG", 0, 0, CERT_WIDTH, CERT_HEIGHT, undefined, "SLOW")

    const pdfBlob = pdf.output("blob")
    const fileName = `${certificateId}-${studentName.replace(/\s+/g, "_")}.pdf`

    const { error: uploadError } = await supabase.storage
      .from("certificates")
      .upload(fileName, pdfBlob, {
        contentType: "application/pdf",
        upsert: true,
      })

    if (uploadError) throw uploadError

    const { data } = supabase.storage.from("certificates").getPublicUrl(fileName)
    return data.publicUrl
  } finally {
    if (stage.parentNode) {
      stage.parentNode.removeChild(stage)
    }
  }
}