import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import { supabase } from "@/lib/supabase"
import { prepareCloneForHtml2Canvas } from "@/utils/pdfCaptureCompat"

const CERT_WIDTH = 1123
const CERT_HEIGHT = 794

export async function exportCertificatePdf({ studentName, certificateId }) {
  const node = document.getElementById("certificate-render-target")

  if (!node) {
    throw new Error("Certificate preview not found on the page.")
  }

  if (document.fonts?.ready) {
    await document.fonts.ready
  }

  const canvas = await html2canvas(node, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#FAF8F2",
    width: CERT_WIDTH,
    height: CERT_HEIGHT,
    windowWidth: CERT_WIDTH,
    windowHeight: CERT_HEIGHT,
    onclone: (clonedDoc) => {
      prepareCloneForHtml2Canvas(clonedDoc, node, "certificate-render-target")

      // Also scrub any remaining oklab/oklch on all computed border sides & shadows
      const clonedRoot = clonedDoc.getElementById("certificate-render-target")
      if (!clonedRoot) return

      const extraProps = [
        "border-top-color",
        "border-right-color",
        "border-bottom-color",
        "border-left-color",
        "outline-color",
        "text-decoration-color",
      ]

      const origEls = [node, ...node.querySelectorAll("*")]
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

  const imgData = canvas.toDataURL("image/png")

  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: [CERT_WIDTH, CERT_HEIGHT],
  })

  pdf.addImage(imgData, "PNG", 0, 0, CERT_WIDTH, CERT_HEIGHT)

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
}