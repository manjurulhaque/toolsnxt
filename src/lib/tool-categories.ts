export const toolCategories = [
  { id: "image", name: "Image" },
  { id: "pdf", name: "PDF" },
  { id: "utility", name: "Utility" },
  { id: "design", name: "Design" },
  { id: "security", name: "Security" },
  { id: "developer", name: "Developer" },
  { id: "text", name: "Text" },
  { id: "math", name: "Math" },
  { id: "finance", name: "Finance" },
  { id: "time", name: "Time" },
  { id: "date", name: "Date" },
  { id: "health", name: "Health" },
  { id: "seo", name: "SEO" },
  { id: "accessibility", name: "Accessibility" },
  { id: "focus", name: "Focus" },
] as const

export type ToolCategory = (typeof toolCategories)[number]
export type ToolCategoryName = ToolCategory["name"]
export type ToolIconId = ToolCategory["id"]

export function getCategoryHeadingId(id: ToolIconId) {
  return `${id}-tools`
}

export const categoryByName = new Map<ToolCategoryName, ToolCategory>(
  toolCategories.map((category) => [category.name, category]),
)
