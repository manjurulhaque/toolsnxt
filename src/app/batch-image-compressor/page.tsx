import type { Metadata } from "next"
import { ToolIntro, ToolPage, ToolPanel } from "@/components/tool-page"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import { BatchImageCompressorTool } from "./batch-image-compressor-tool"

const pagePath = "/batch-image-compressor"
const title = "Batch Image Compressor | Compress JPG, PNG and WebP"
const description =
  "Compress multiple JPG, PNG, and WebP images in your browser. Compare file sizes and download results individually or in one ZIP."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: pagePath },
  openGraph: { title, description, url: `${SITE_URL}${pagePath}`, siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary", title, description },
}

export default function BatchImageCompressorPage() {
  return (
    <ToolPage columns="wide-output">
      <ToolPanel className="lg:col-span-2">
        <ToolIntro eyebrow="Image tool" title="Batch Image Compressor">
          Shrink several images in one batch, compare file sizes, and download the results in a ZIP. Your files stay on your device.
        </ToolIntro>
      </ToolPanel>
      <BatchImageCompressorTool />
    </ToolPage>
  )
}
