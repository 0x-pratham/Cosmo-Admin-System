import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import { supabase } from "@/lib/supabase"
import { prepareCloneForHtml2Canvas } from "@/utils/pdfCaptureCompat"

const CERT_WIDTH = 1123
const CERT_HEIGHT = 794
const HD_SCALE = 4
const GENXCODE_PUBLIC_SVG = "/genxcode.svg"
const GENXCODE_LOGO_SELECTOR =
  'img[src="/genxcode.svg"], img[src*="genxcode.svg"], [data-cert-logo="genxcode"], [data-cert-logo="watermark"]'

async function rasterizeSvgToPngDataUrl(url = GENXCODE_PUBLIC_SVG, maxDim = 600) {
  try {
    const res = await fetch(url, { cache: "no-cache" })
    if (!res.ok) return null
    let svgText = await res.text()
    if (!svgText.includes("<svg")) return null

    const viewBoxMatch =
      /viewBox=["']\s*([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s*["']/i.exec(svgText)
    const vbWidth = viewBoxMatch ? parseFloat(viewBoxMatch[3]) : 512
    const vbHeight = viewBoxMatch ? parseFloat(viewBoxMatch[4]) : 512
    const ratio = vbWidth && vbHeight ? vbWidth / vbHeight : 1

    const outWidth = ratio >= 1 ? maxDim : Math.round(maxDim * ratio)
    const outHeight = ratio >= 1 ? Math.round(maxDim / ratio) : maxDim

    svgText = svgText.replace(
      /<svg\b([^>]*)>/i,
      (_, attrs) =>
        `<svg${attrs.replace(/\s(?:width|height)=["'][^"']*["']/gi, "")} width="${outWidth}" height="${outHeight}">`
    )

    // Direct data-URI fallback if blob URL fails in off-screen canvas drawing
    const dataUriSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`
    const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" })
    const blobUrl = URL.createObjectURL(blob)

    const drawFromSrc = (src, revokeBlob = false) =>
      new Promise((resolve) => {
        const img = new Image()
        img.onload = async () => {
          try {
            if (typeof img.decode === "function") {
              await img.decode().catch(() => {})
            }
            const canvas = document.createElement("canvas")
            canvas.width = outWidth
            canvas.height = outHeight
            const ctx = canvas.getContext("2d")
            ctx.imageSmoothingEnabled = true
            ctx.imageSmoothingQuality = "high"
            ctx.drawImage(img, 0, 0, outWidth, outHeight)
            if (revokeBlob) URL.revokeObjectURL(blobUrl)
            resolve(canvas.toDataURL("image/png"))
          } catch {
            if (revokeBlob) URL.revokeObjectURL(blobUrl)
            resolve(null)
          }
        }
        img.onerror = () => {
          if (revokeBlob) URL.revokeObjectURL(blobUrl)
          resolve(null)
        }
        img.src = src
      })

    const fromBlob = await drawFromSrc(blobUrl, true)
    if (fromBlob) return fromBlob
    return await drawFromSrc(dataUriSvg, false)
  } catch {
    return null
  }
}

function applyGenXCodeLogoToTree(root, pngDataUrl) {
  if (!root || !pngDataUrl) return
  const targets = root.querySelectorAll(GENXCODE_LOGO_SELECTOR)
  targets.forEach((img) => {
    const isWatermark = img.getAttribute("data-cert-logo") === "watermark"
    img.removeAttribute("srcset")
    img.removeAttribute("crossorigin")
    img.src = pngDataUrl
    img.style.setProperty("display", "block", "important")
    img.style.setProperty("visibility", "visible", "important")
    img.style.setProperty("opacity", isWatermark ? "0.08" : "1", "important")
    if (!isWatermark) {
      img.style.setProperty("height", "96px", "important")
      img.style.setProperty("width", "auto", "important")
      img.style.setProperty("max-width", "176px", "important")
      img.style.setProperty("object-fit", "contain", "important")
    }
  })
}

async function waitForImagesLoaded(container, timeoutMs = 4000) {
  const imgs = Array.from(container.querySelectorAll("img"))
  await Promise.all(
    imgs.map(async (img) => {
      if (!img.complete || img.naturalWidth === 0) {
        await new Promise((resolve) => {
          const timer = setTimeout(resolve, timeoutMs)
          const done = () => {
            clearTimeout(timer)
            resolve()
          }
          img.addEventListener("load", done, { once: true })
          img.addEventListener("error", done, { once: true })
        })
      }
      if (typeof img.decode === "function") {
        await img.decode().catch(() => {})
      }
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

  const genxLogoPng = await rasterizeSvgToPngDataUrl(GENXCODE_PUBLIC_SVG, 600)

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

  applyGenXCodeLogoToTree(captureTarget, genxLogoPng)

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

        applyGenXCodeLogoToTree(clonedRoot, genxLogoPng)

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