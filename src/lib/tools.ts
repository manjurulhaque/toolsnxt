import { categoryByName, toolCategories, type ToolCategoryName, type ToolIconId } from "./tool-categories"

type ToolPattern =
  | "calculator" | "converter" | "file-processor" | "text-processor" | "code-editor"
  | "generator" | "image-editor" | "comparison" | "lookup" | "multi-step" | "timer" | "tracker"

type ToolDefinition = {
  slug: string
  title: string
  category: ToolCategoryName
  description: string
  pattern: ToolPattern
  subcategory?: string
  icon?: ToolIconId
  keywords?: readonly string[]
  status?: "published" | "draft"
  featured?: { order: number; label?: string }
  processing?: "browser" | "server" | "hybrid"
  availability?: "offline-capable" | "online-only"
  capabilities?: readonly ("file-input" | "download" | "local-storage" | "optional-network")[]
  seo?: { title?: string; description?: string; keywords?: readonly string[]; index?: boolean }
}

// Array order is the public display order. Keep existing slugs stable for URLs and saved preferences.
const toolDefinitions = [
  {
    title: "Image to PDF",
    slug: "image-to-pdf",
    category: "Image",
    pattern: "file-processor",
    description: "Combine images into a downloadable PDF in your browser.",
  },
  {
    title: "PDF Merge",
    slug: "pdf-merge",
    category: "PDF",
    pattern: "file-processor",
    featured: { order: 1 },
    description: "Combine multiple PDF files into one downloadable document locally.",
  },
  {
    title: "PDF Split",
    slug: "pdf-split",
    category: "PDF",
    pattern: "file-processor",
    description: "Extract page ranges or split one PDF into separate page files locally.",
  },
  {
    title: "PDF Page Organizer",
    slug: "pdf-page-organizer",
    category: "PDF",
    pattern: "file-processor",
    capabilities: ["file-input", "download"],
    description: "Reorder PDF pages with thumbnails, rotate or remove pages, and download the edited PDF.",
  },
  {
    title: "PDF Compress",
    slug: "pdf-compress",
    category: "PDF",
    pattern: "file-processor",
    description: "Optimize PDF structure and download a smaller local copy when possible.",
  },
  {
    title: "PDF to Images",
    slug: "pdf-to-images",
    category: "PDF",
    pattern: "file-processor",
    description: "Render PDF pages as downloadable PNG or JPEG images locally.",
  },
  {
    title: "Image Converter",
    slug: "image-converter",
    category: "Image",
    pattern: "converter",
    featured: { order: 2 },
    description: "Convert images to PNG, JPG, or WebP with quality and resize controls.",
  },
  {
    title: "Image Resizer",
    slug: "image-resizer",
    category: "Image",
    pattern: "image-editor",
    description: "Resize images with aspect-ratio, crop, fit, quality, and format controls.",
  },
  {
    title: "Batch Image Compressor",
    slug: "batch-image-compressor",
    category: "Image",
    pattern: "file-processor",
    keywords: ["reduce image file size"],
    capabilities: ["file-input", "download"],
    description: "Compress multiple JPG, PNG, and WebP images, compare savings, and download a ZIP.",
  },
  {
    title: "Image to Favicon",
    slug: "image-to-favicon",
    category: "Image",
    pattern: "image-editor",
    keywords: ["favicon maker"],
    description: "Generate favicon.ico and app icon PNG sizes from a logo or image.",
  },
  {
    title: "Image to ASCII",
    slug: "image-to-ascii-art",
    category: "Image",
    pattern: "file-processor",
    keywords: ["ascii art"],
    description: "Turn images into copyable ASCII text art with tone and contrast controls.",
  },
  {
    title: "QR Code Generator",
    slug: "qr-code-generator",
    category: "Utility",
    pattern: "generator",
    featured: { order: 4 },
    description: "Create scannable SVG QR codes for links, text, email, phone, or Wi-Fi.",
  },
  {
    title: "Barcode Generator",
    slug: "barcode-generator",
    category: "Utility",
    pattern: "generator",
    description: "Create Code 128 SVG barcodes for product IDs, URLs, assets, and tickets.",
  },
  {
    title: "Gradient Generator",
    slug: "gradient-generator",
    category: "Design",
    pattern: "generator",
    description: "Build linear, radial, and conic CSS gradients with editable color stops.",
  },
  {
    title: "Color Converter",
    slug: "color-converter",
    category: "Design",
    pattern: "converter",
    description: "Convert HEX colors into RGB, HSL, alpha formats, and CSS variables.",
  },
  {
    title: "Color Contrast Checker",
    slug: "color-contrast-checker",
    category: "Design",
    pattern: "comparison",
    description: "Check HEX color contrast for WCAG AA and AAA, preview text, and copy the CSS color pair.",
  },
  {
    title: "SVG Optimizer / Viewer",
    slug: "svg-optimizer",
    category: "Design",
    pattern: "file-processor",
    description: "Optimize SVG markup, preview it, and copy compact SVG or data URI output.",
  },
  {
    title: "Password Generator",
    slug: "password-generator",
    category: "Security",
    pattern: "generator",
    featured: { order: 5 },
    description: "Generate strong passwords or memorable passphrases locally.",
  },
  {
    title: "Hash Generator",
    slug: "hash-generator",
    category: "Security",
    pattern: "generator",
    description: "Generate MD5 and SHA hashes from text or file contents locally.",
  },
  {
    title: "JSON Formatter",
    slug: "json-formatter",
    category: "Developer",
    pattern: "code-editor",
    keywords: ["pretty print"],
    featured: { order: 3 },
    description: "Validate, pretty-print, minify, and sort JSON locally in your browser.",
  },
  {
    title: "YAML JSON Converter",
    slug: "yaml-json-converter",
    category: "Developer",
    pattern: "converter",
    keywords: ["yml"],
    description: "Convert YAML to JSON or JSON to YAML with formatting controls.",
  },
  {
    title: "HTML CSS JS Minifier",
    slug: "html-css-js-minifier",
    category: "Developer",
    pattern: "code-editor",
    keywords: ["uglify"],
    featured: { order: 6, label: "HTML, CSS & JS Minifier" },
    description: "Minify HTML, CSS, or JavaScript locally with copy and download actions.",
  },
  {
    title: "CSV to JSON",
    slug: "csv-to-json",
    category: "Developer",
    pattern: "converter",
    description: "Convert pasted CSV into JSON objects or row arrays with copy and download.",
  },
  {
    title: "Regex Tester",
    slug: "regex-tester",
    category: "Developer",
    pattern: "code-editor",
    description: "Test JavaScript regular expressions with flags, highlights, and capture groups.",
  },
  {
    title: "URL Encoder / Decoder",
    slug: "url-encoder-decoder",
    category: "Developer",
    pattern: "converter",
    description: "Encode and decode URLs, query components, Base64 text, and query parameters.",
  },
  {
    title: "Base64 Encoder / Decoder",
    slug: "base64-encoder-decoder",
    category: "Developer",
    pattern: "converter",
    featured: { order: 9 },
    description: "Encode text, decode Base64, or convert files into Base64 data locally.",
  },
  {
    title: "JWT Decoder",
    slug: "jwt-decoder",
    category: "Developer",
    pattern: "code-editor",
    keywords: ["json web token"],
    description: "Decode JWT headers and payloads locally with common claim summaries.",
  },
  {
    title: "UUID Generator",
    slug: "uuid-generator",
    category: "Developer",
    pattern: "generator",
    description: "Generate single or bulk UUID v4 values with formatting and export options.",
  },
  {
    title: "JSON to TypeScript",
    slug: "json-to-typescript",
    category: "Developer",
    pattern: "converter",
    description: "Infer TypeScript interfaces or type aliases from pasted JSON.",
  },
  {
    title: "Cron Expression Builder",
    slug: "cron-expression-builder",
    category: "Developer",
    pattern: "generator",
    description: "Build five-field cron expressions with readable summaries and run previews.",
  },
  {
    title: "Markdown Previewer",
    slug: "markdown-previewer",
    category: "Text",
    pattern: "code-editor",
    capabilities: ["optional-network"],
    description: "Write Markdown, preview formatted HTML, and copy the source or rendered markup.",
  },
  {
    title: "Text Diff Checker",
    slug: "text-diff-checker",
    category: "Text",
    pattern: "comparison",
    description: "Compare two text blocks with added, removed, and changed line highlights.",
  },
  {
    title: "Lorem Ipsum Generator",
    slug: "lorem-ipsum-generator",
    category: "Text",
    pattern: "generator",
    description: "Generate placeholder words, sentences, or paragraphs with copy and download.",
  },
  {
    title: "Word / Character Counter",
    slug: "word-character-counter",
    category: "Text",
    pattern: "text-processor",
    keywords: ["character count"],
    description: "Count words, characters, lines, reading time, and keyword density.",
  },
  {
    title: "Typing Speed Test",
    slug: "typing-speed-test",
    category: "Text",
    pattern: "timer",
    featured: { order: 10 },
    description: "Measure WPM, accuracy, mistakes, and progress with timed typing passages.",
  },
  {
    title: "Scientific Calculator",
    slug: "scientific-calculator",
    category: "Math",
    pattern: "calculator",
    featured: { order: 7 },
    description: "Evaluate scientific expressions with trig, logs, powers, memory, and history.",
  },
  {
    title: "Percentage Calculator",
    slug: "percentage-calculator",
    category: "Math",
    pattern: "calculator",
    keywords: ["percent calculator"],
    description: "Calculate percentages, percent change, ratios, and increase or decrease values.",
  },
  {
    title: "Loan Calculator",
    slug: "loan-calculator",
    category: "Finance",
    pattern: "calculator",
    description: "Estimate payments, total interest, payoff time, and extra-payment savings.",
  },
  {
    title: "Unit Converter",
    slug: "unit-converter",
    category: "Math",
    pattern: "converter",
    description: "Convert common length, weight, temperature, and volume units.",
  },
  {
    title: "Timezone Converter",
    slug: "timezone-converter",
    category: "Time",
    pattern: "converter",
    keywords: ["time zone"],
    description: "Compare times across major cities and time zones.",
  },
  {
    title: "Age Calculator",
    slug: "age-calculator",
    category: "Date",
    pattern: "calculator",
    description: "Calculate exact age and next birthday timing from a date of birth.",
  },
  {
    title: "BMI Calculator",
    slug: "bmi-calculator",
    category: "Health",
    pattern: "calculator",
    description: "Estimate adult BMI from metric or U.S. height and weight inputs.",
  },
  {
    title: "Body Weight Calculator",
    slug: "body-weight-calculator",
    category: "Health",
    pattern: "calculator",
    description: "Estimate adult ideal body weight from height using common formulas.",
  },
  {
    title: "Creatinine Clearance Calculator",
    slug: "creatinine-clearance-calculator",
    category: "Health",
    pattern: "calculator",
    description: "Estimate adult creatinine clearance with the Cockcroft-Gault equation.",
  },
  {
    title: "Blood Pressure Log",
    slug: "blood-pressure-log",
    category: "Health",
    pattern: "tracker",
    capabilities: ["local-storage"],
    description: "Track home blood pressure readings, view seven-day trends, and print a summary from your browser.",
  },
  {
    title: "Pregnancy Due Date Calculator",
    slug: "pregnancy-due-date-calculator",
    category: "Health",
    pattern: "calculator",
    description: "Estimate your due date and current pregnancy weeks with an optional cycle-length adjustment.",
  },
  {
    title: "Target Heart Rate Calculator",
    slug: "target-heart-rate-calculator",
    category: "Health",
    pattern: "calculator",
    description: "Estimate your maximum heart rate and moderate and vigorous exercise ranges by age.",
  },
  {
    title: "Case Converter",
    slug: "case-converter",
    category: "Text",
    pattern: "text-processor",
    description: "Convert text into sentence, title, camel, pascal, snake, and kebab case.",
  },
  {
    title: "HTML to Markdown",
    slug: "html-to-markdown",
    category: "Text",
    pattern: "converter",
    description: "Convert pasted HTML into clean Markdown with links, lists, code, and tables.",
  },
  {
    title: "XML Sitemap Generator",
    slug: "xml-sitemap-generator",
    category: "SEO",
    pattern: "generator",
    featured: { order: 8 },
    description: "Build a sitemap.xml file from URLs or paths with metadata options.",
  },
  {
    title: "Meta Tag Generator",
    slug: "meta-tag-generator",
    category: "SEO",
    pattern: "generator",
    description: "Generate SEO, Open Graph, Twitter card, canonical, and robots tags.",
  },
  {
    title: "Robots.txt Generator",
    slug: "robots-txt-generator",
    category: "SEO",
    pattern: "generator",
    description: "Build robots.txt rules with allow, disallow, sitemap, host, and crawl delay.",
  },
  {
    title: "Screen Reader Simulator",
    slug: "screen-reader-simulator",
    category: "Accessibility",
    pattern: "code-editor",
    description: "Preview simplified reading order and announcements from pasted HTML.",
  },
  {
    title: "Countdown Timer",
    slug: "countdown-timer",
    category: "Time",
    pattern: "timer",
    description: "Count down a preset or custom duration in hours, minutes, and seconds.",
  },
  {
    title: "Stopwatch",
    slug: "stopwatch",
    category: "Time",
    pattern: "timer",
    description: "Track elapsed time with lap splits for practice, workouts, and focused tasks.",
  },
  {
    title: "Interval Timer",
    slug: "interval-timer",
    category: "Time",
    pattern: "timer",
    description: "Alternate work and rest rounds for HIIT, drills, routines, and focus blocks.",
  },
  {
    title: "Sleep Calculator",
    slug: "sleep-time-calculator",
    category: "Health",
    pattern: "calculator",
    keywords: ["sleep cycles"],
    description: "Plan bedtimes or wake times around 90-minute sleep cycles.",
  },
  {
    title: "Pomodoro Timer",
    slug: "pomodoro-timer",
    category: "Focus",
    pattern: "timer",
    description: "Run work and break sessions with a simple Pomodoro timer.",
  },
] as const satisfies readonly ToolDefinition[]

export type ToolId = (typeof toolDefinitions)[number]["slug"]

// Newest releases first. Registry order serves the directory and does not reflect release order.
const recentAdditionIds = [
  "target-heart-rate-calculator",
  "pregnancy-due-date-calculator",
  "blood-pressure-log",
  "pdf-page-organizer",
  "color-contrast-checker",
  "batch-image-compressor",
] as const satisfies readonly ToolId[]

const relatedToolIds: Partial<Record<ToolId, readonly ToolId[]>> = {
  "age-calculator": ["countdown-timer", "timezone-converter", "stopwatch"],
  "timezone-converter": ["age-calculator", "sleep-time-calculator", "countdown-timer"],
  "word-character-counter": ["case-converter", "text-diff-checker", "markdown-previewer", "html-to-markdown", "json-formatter", "base64-encoder-decoder", "qr-code-generator"],
  "html-to-markdown": ["markdown-previewer", "html-css-js-minifier", "json-formatter", "yaml-json-converter", "base64-encoder-decoder", "url-encoder-decoder", "regex-tester", "text-diff-checker"],
  "typing-speed-test": ["word-character-counter", "pomodoro-timer", "stopwatch", "interval-timer", "case-converter", "lorem-ipsum-generator"],
  "lorem-ipsum-generator": ["word-character-counter", "case-converter", "markdown-previewer", "html-to-markdown", "json-formatter", "qr-code-generator"],
  "barcode-generator": ["qr-code-generator", "uuid-generator", "base64-encoder-decoder", "case-converter", "hash-generator", "url-encoder-decoder", "password-generator"],
  "gradient-generator": ["color-converter", "color-contrast-checker", "image-converter", "image-resizer", "svg-optimizer", "qr-code-generator", "base64-encoder-decoder"],
  "uuid-generator": ["password-generator", "hash-generator", "base64-encoder-decoder", "json-formatter", "jwt-decoder", "timezone-converter", "qr-code-generator"],
  "password-generator": ["hash-generator", "uuid-generator", "base64-encoder-decoder"],
  "hash-generator": ["password-generator", "base64-encoder-decoder", "uuid-generator", "url-encoder-decoder", "jwt-decoder", "json-formatter"],
  "xml-sitemap-generator": ["robots-txt-generator", "meta-tag-generator", "url-encoder-decoder", "html-to-markdown", "html-css-js-minifier", "svg-optimizer"],
  "robots-txt-generator": ["xml-sitemap-generator", "meta-tag-generator", "url-encoder-decoder", "html-css-js-minifier", "text-diff-checker", "svg-optimizer"],
  "cron-expression-builder": ["timezone-converter", "countdown-timer", "stopwatch", "json-formatter", "regex-tester", "url-encoder-decoder"],
  "percentage-calculator": ["scientific-calculator", "loan-calculator", "unit-converter"],
  "loan-calculator": ["percentage-calculator", "scientific-calculator", "unit-converter"],
  "bmi-calculator": ["body-weight-calculator", "age-calculator", "percentage-calculator"],
  "body-weight-calculator": ["bmi-calculator", "creatinine-clearance-calculator", "age-calculator"],
  "creatinine-clearance-calculator": ["bmi-calculator", "body-weight-calculator", "unit-converter"],
  "blood-pressure-log": ["target-heart-rate-calculator", "pregnancy-due-date-calculator", "bmi-calculator", "body-weight-calculator", "sleep-time-calculator"],
  "pregnancy-due-date-calculator": ["blood-pressure-log", "age-calculator", "sleep-time-calculator"],
  "target-heart-rate-calculator": ["blood-pressure-log", "bmi-calculator", "sleep-time-calculator"],
  "sleep-time-calculator": ["age-calculator", "bmi-calculator", "interval-timer"],
  "yaml-json-converter": ["json-formatter", "json-to-typescript", "csv-to-json", "text-diff-checker", "html-css-js-minifier", "base64-encoder-decoder"],
  "html-css-js-minifier": ["json-formatter", "html-to-markdown", "markdown-previewer", "base64-encoder-decoder", "url-encoder-decoder", "regex-tester", "svg-optimizer", "text-diff-checker"],
  "csv-to-json": ["json-formatter", "yaml-json-converter", "xml-sitemap-generator", "base64-encoder-decoder", "url-encoder-decoder", "regex-tester", "text-diff-checker"],
  "url-encoder-decoder": ["base64-encoder-decoder", "meta-tag-generator", "json-formatter", "html-to-markdown", "jwt-decoder", "regex-tester"],
  "base64-encoder-decoder": ["url-encoder-decoder", "json-formatter", "jwt-decoder", "hash-generator", "qr-code-generator", "text-diff-checker", "case-converter", "regex-tester"],
  "jwt-decoder": ["base64-encoder-decoder", "json-formatter", "hash-generator", "url-encoder-decoder", "regex-tester", "uuid-generator"],
  "json-to-typescript": ["json-formatter", "csv-to-json", "yaml-json-converter", "jwt-decoder", "base64-encoder-decoder", "regex-tester", "html-css-js-minifier"],
  "image-to-favicon": ["image-resizer", "image-converter", "svg-optimizer", "color-converter", "base64-encoder-decoder", "qr-code-generator", "gradient-generator"],
  "image-to-ascii-art": ["image-resizer", "image-converter", "image-to-pdf", "base64-encoder-decoder", "qr-code-generator", "color-converter", "gradient-generator", "markdown-previewer"],
  "image-converter": ["image-resizer", "batch-image-compressor", "image-to-pdf", "pdf-to-images", "image-to-favicon", "image-to-ascii-art", "pdf-compress", "base64-encoder-decoder", "qr-code-generator", "color-converter"],
  "batch-image-compressor": ["image-resizer", "image-converter", "image-to-pdf"],
  "pdf-merge": ["pdf-split", "pdf-page-organizer", "pdf-compress", "pdf-to-images", "image-to-pdf", "image-converter", "image-resizer", "qr-code-generator"],
  "pdf-split": ["pdf-merge", "pdf-page-organizer", "pdf-compress", "pdf-to-images", "image-to-pdf", "image-converter", "image-resizer", "qr-code-generator"],
  "pdf-compress": ["pdf-merge", "pdf-split", "pdf-to-images", "image-to-pdf", "image-converter", "image-resizer", "qr-code-generator"],
  "pdf-to-images": ["pdf-compress", "pdf-merge", "pdf-split", "image-converter", "image-resizer", "image-to-pdf", "qr-code-generator"],
  "color-converter": ["gradient-generator", "color-contrast-checker", "image-converter", "image-resizer", "svg-optimizer", "base64-encoder-decoder", "qr-code-generator", "case-converter"],
  "color-contrast-checker": ["color-converter", "gradient-generator", "screen-reader-simulator"],
  "svg-optimizer": ["image-converter", "image-resizer", "html-css-js-minifier", "qr-code-generator", "base64-encoder-decoder", "color-converter"],
  "scientific-calculator": ["percentage-calculator", "loan-calculator", "unit-converter"],
  "unit-converter": ["scientific-calculator", "percentage-calculator", "bmi-calculator", "age-calculator", "timezone-converter", "loan-calculator"],
  "screen-reader-simulator": ["meta-tag-generator", "html-to-markdown", "svg-optimizer", "text-diff-checker", "word-character-counter", "color-converter"],
  "countdown-timer": ["stopwatch", "pomodoro-timer", "interval-timer", "timezone-converter", "age-calculator", "unit-converter", "qr-code-generator"],
  "stopwatch": ["countdown-timer", "pomodoro-timer", "interval-timer", "timezone-converter", "age-calculator", "unit-converter"],
  "interval-timer": ["stopwatch", "countdown-timer", "pomodoro-timer", "timezone-converter", "sleep-time-calculator", "qr-code-generator"],
  "pomodoro-timer": ["countdown-timer", "stopwatch", "interval-timer"],
  "case-converter": ["word-character-counter", "text-diff-checker", "lorem-ipsum-generator", "markdown-previewer", "html-to-markdown", "json-formatter", "base64-encoder-decoder", "url-encoder-decoder"],
  "text-diff-checker": ["word-character-counter", "case-converter", "json-formatter", "yaml-json-converter", "html-to-markdown", "regex-tester"],
  "regex-tester": ["json-formatter", "html-css-js-minifier", "case-converter", "word-character-counter", "text-diff-checker", "url-encoder-decoder"],
  "json-formatter": ["json-to-typescript", "csv-to-json", "yaml-json-converter", "jwt-decoder", "base64-encoder-decoder", "regex-tester", "html-css-js-minifier"],
  "qr-code-generator": ["barcode-generator", "url-encoder-decoder", "base64-encoder-decoder", "image-converter"],
  "image-resizer": ["image-converter", "batch-image-compressor", "image-to-pdf", "pdf-to-images", "image-to-favicon", "image-to-ascii-art", "pdf-compress", "svg-optimizer", "base64-encoder-decoder", "qr-code-generator", "color-converter"],
  "image-to-pdf": ["pdf-merge", "pdf-split", "pdf-compress", "pdf-to-images", "image-resizer", "image-converter", "base64-encoder-decoder", "qr-code-generator"],
  "meta-tag-generator": ["robots-txt-generator", "xml-sitemap-generator", "html-css-js-minifier", "html-to-markdown", "json-formatter", "url-encoder-decoder"],
  "markdown-previewer": ["html-to-markdown", "html-css-js-minifier", "json-formatter", "case-converter", "word-character-counter", "lorem-ipsum-generator"],
  "pdf-page-organizer": ["pdf-merge", "pdf-split", "pdf-to-images"],
}

export type Tool = ToolDefinition & {
  id: ToolId
  slug: ToolId
  href: `/${ToolId}`
  icon: ToolIconId
  order: number
  keywords: readonly string[]
  status: NonNullable<ToolDefinition["status"]>
  processing: NonNullable<ToolDefinition["processing"]>
  availability: NonNullable<ToolDefinition["availability"]>
  relatedToolIds: readonly ToolId[]
}

export const toolRegistry: readonly Tool[] = toolDefinitions.map((source, order) => {
  const definition: ToolDefinition = source
  return {
    ...definition,
    id: source.slug,
    slug: source.slug,
    href: `/${source.slug}`,
    icon: definition.icon ?? categoryByName.get(definition.category)!.id,
    order,
    keywords: definition.keywords ?? [],
    status: definition.status ?? "published",
    processing: definition.processing ?? "browser",
    availability: definition.availability ?? "offline-capable",
    relatedToolIds: relatedToolIds[source.slug] ?? [],
  }
})

export const tools = toolRegistry.filter((tool) => tool.status === "published")
const toolsByHref = new Map<string, Tool>(tools.map((tool) => [tool.href, tool]))
const toolsById = new Map<ToolId, Tool>(tools.map((tool) => [tool.id, tool]))

export const toolsByCategory = toolCategories.map((category) => ({
  ...category,
  tools: tools.filter((tool) => tool.category === category.name),
}))

export const offlineTools = tools.filter((tool) => tool.availability === "offline-capable")
export const indexableTools = tools.filter((tool) => tool.seo?.index !== false)
export const featuredTools = tools
  .flatMap((tool) => tool.featured ? [{ ...tool.featured, href: tool.href, title: tool.featured.label ?? tool.title }] : [])
  .sort((first, second) => first.order - second.order)

export const recentlyAddedTools = recentAdditionIds.flatMap((id) => {
  const tool = toolsById.get(id)
  return tool ? [tool] : []
})

export function getToolByHref(href: string) {
  return toolsByHref.get(href)
}

export function getRecentTools(hrefs: readonly string[]) {
  return hrefs.flatMap((href) => {
    const tool = getToolByHref(href)
    return tool ? [tool] : []
  })
}

export function getRelatedTools(id: ToolId) {
  return (toolsById.get(id)?.relatedToolIds ?? []).flatMap((relatedId) => {
    const tool = toolsById.get(relatedId)
    return tool ? [tool] : []
  })
}

export type ToolFilter = "All" | "Favorites" | ToolCategoryName

const searchTerms = new Map(tools.map((tool) => [
  tool.id,
  [tool.title, tool.description, tool.category, ...tool.keywords].map((term) => term.toLowerCase()),
]))

export function searchTools({
  query = "",
  category = "All",
  favorites = [],
  pinFavorites = false,
}: {
  query?: string
  category?: ToolFilter
  favorites?: readonly string[]
  pinFavorites?: boolean
} = {}) {
  const normalizedQuery = query.trim().toLowerCase()
  const favoriteHrefs = new Set(favorites)
  const matches = tools.filter((tool) => {
    if (category === "Favorites" && !favoriteHrefs.has(tool.href)) return false
    if (category !== "All" && category !== "Favorites" && tool.category !== category) return false
    return !normalizedQuery || searchTerms.get(tool.id)?.some((term) => term.includes(normalizedQuery))
  })
  if (pinFavorites && !normalizedQuery && category === "All") {
    return [
      ...matches.filter((tool) => favoriteHrefs.has(tool.href)),
      ...matches.filter((tool) => !favoriteHrefs.has(tool.href)),
    ]
  }
  return matches
}

export const suggestedToolQueries = ["pdf", "json", "image", "calculator", "minifier", "converter"] as const
