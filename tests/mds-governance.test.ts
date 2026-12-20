import assert from "node:assert/strict"
import { mkdtempSync, mkdirSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { ESLint } from "eslint"
import { inspectDesignSource, readDesignSources } from "../scripts/check-design-drift.mjs"

const eslint = new ESLint()

async function boundaryViolations(filePath: string, source: string) {
  const [result] = await eslint.lintText(source, { filePath })
  assert.ok(result)
  assert.ok(!result.messages.some((message) => message.fatal), "The fixture must parse")
  return result.messages.filter((message) => message.ruleId === "mds/dependency-boundaries")
}

test("shared primitives and composites reject reverse dependencies", async () => {
  const cases = [
    ["src/components/ui/fixture.ts", 'import { routeTool } from "@/app/example/tool"'],
    ["src/components/ui/fixture.ts", 'export { routeTool } from "../../app/example/tool"'],
    ["src/components/ui/fixture.ts", 'import { panel } from "../tools/workspace"'],
    ["src/components/layout/fixture.ts", 'export * from "../../templates/tool-page-template"'],
    ["src/components/tools/fixture.ts", 'import { template } from "@/templates/tool-page-template"'],
    ["src/templates/fixture.ts", 'const feature = import("@/app/example/tool")'],
    ["src/templates/fixture.ts", 'const feature = import(`../app/example/tool`)'],
    ["src/components/ui/fixture.ts", 'type Feature = import("@/app/example/tool").Feature'],
  ]

  for (const [file, code] of cases) {
    assert.equal((await boundaryViolations(file, code)).length, 1, `${file}: ${code}`)
  }
})

test("dependency checks allow approved presentation and feature imports", async () => {
  const cases = [
    ["src/components/ui/fixture.ts", 'import { Button } from "@/components/ui/button"'],
    ["src/components/layout/fixture.ts", 'import { ArrowRightIcon } from "../icons"'],
    ["src/components/tools/fixture.ts", 'import { copyToClipboard } from "@/lib/browser-actions"'],
    ["src/templates/fixture.ts", 'import { ToolWorkspace } from "../components/tools/workspace"'],
    ["src/templates/fixture.ts", 'import { ContentPageTemplate } from "./content-page-template"'],
    ["src/app/example/fixture.ts", 'import { ToolPageTemplate } from "@/templates/tool-page-template"'],
  ]

  for (const [file, code] of cases) {
    assert.equal((await boundaryViolations(file, code)).length, 0, `${file}: ${code}`)
  }
})

test("retired color tokens are rejected in declarations and references regardless of former allowances", () => {
  const removedTokens = [
    "--page-cream", "--ink-900", "--ink-800", "--ink-700", "--accent-rust",
    "--accent-gold", "--accent-sand", "--color-background", "--color-foreground",
  ]
  const formerConsumer = "src/app/age-calculator/page.tsx"
  for (const token of removedTokens) {
    const usage = `"text-[var(${token})]"`
    const definition = `:root { ${token}: #ffffff; }`
    assert.equal(inspectDesignSource(formerConsumer, usage)[0].code, "removed-token")
    assert.equal(inspectDesignSource("src/app/globals.css", definition)[0].code, "removed-token")
    assert.equal(inspectDesignSource("src/app/new/page.tsx", usage)[0].code, "removed-token")
  }
  assert.equal(inspectDesignSource(formerConsumer, "var(--page-cream) var(--ink-900) var(--ink-900)").length, 2)
  assert.deepEqual(inspectDesignSource(formerConsumer, '"text-mds-foreground" var(--mds-color-background)'), [])
  assert.deepEqual(inspectDesignSource(formerConsumer, "var(--ink-900-muted) var(--color-background-extra)"), [])
})

test("shared palette checks detect literal colors and allow semantic and functional values", () => {
  const file = "src/components/ui/fixture.tsx"
  const source = 'const style = "dark:bg-white hover:text-rose-600/80! border-[#abcdef] bg-[rgb(0_0_0)]"'
  const findings = inspectDesignSource(file, source)
  assert.equal(findings.length, 4)
  assert.ok(findings.every((finding) => finding.code === "literal-palette-color" && finding.line === 1))
  assert.deepEqual(inspectDesignSource(file, 'const style = "bg-mds-surface text-mds-foreground bg-[var(--mds-color-surface)] text-[12px]"'), [])
  assert.deepEqual(inspectDesignSource("src/app/image-example/tool.tsx", source), [])
  assert.equal(inspectDesignSource("src/components/ui/fixture.css", ".sample { @apply ring-offset-white; }")[0].code, "literal-palette-color")
})

test("drift discovery includes new source files without Git staging", () => {
  const root = mkdtempSync(join(tmpdir(), "mds-drift-"))
  const newDirectory = join(root, "new")
  mkdirSync(newDirectory)
  const newSource = join(newDirectory, "tool.tsx")
  const ignored = join(newDirectory, "image.svg")
  try {
    const token = "--ink-900"
    writeFileSync(newSource, `"text-[var(${token})]"`)
    writeFileSync(ignored, "<svg/>")
    const sources = readDesignSources(root)
    assert.deepEqual(sources.map(({ file }) => file), ["src/new/tool.tsx"])
    assert.equal(inspectDesignSource(sources[0].file, sources[0].source)[0].code, "removed-token")
  } finally {
    unlinkSync(newSource)
    unlinkSync(ignored)
    rmdirSync(newDirectory)
    rmdirSync(root)
  }
})
