import { readFileSync, readdirSync } from "node:fs"
import { join, relative, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"

const sourceRoot = fileURLToPath(new URL("../src/", import.meta.url))
const baselinePath = new URL("../docs/design-system/DRIFT_BASELINE.json", import.meta.url)
const sourceExtension = /\.(?:[cm]?[jt]s|[jt]sx|css)$/i
const legacyToken = /--(?:page-cream|ink-900|ink-800|ink-700|accent-rust)(?![\w-])/g
const removedToken = /--(?:accent-sand|accent-gold|color-background|color-foreground)(?![\w-])/g
const sharedPresentation = /^src\/(?:components\/(?:ui|layout|tools)\/|templates\/)/

const colorRole = /(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|outline|fill|stroke|from|via|to|decoration|accent|caret|divide|shadow)/.source
const paletteColor = /(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})/.source
const arbitraryColor = /\[(?:color:)?(?:#[\da-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^\]]+\)|black|white|red|green|blue|yellow|gray)\]/.source
const literalColorUtility = new RegExp(
  String.raw`(?:^|:)!?${colorRole}-(?:${paletteColor}|${arbitraryColor})(?:\/(?:[\d.]+|\[[^\]]+\]))?!?$`,
  "i",
)

export function legacyTokenCounts(source) {
  const counts = {}
  for (const token of source.match(legacyToken) ?? []) {
    counts[token] = (counts[token] ?? 0) + 1
  }
  return counts
}

export function readDesignSources(root = sourceRoot) {
  const sources = []

  function visit(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name)
      if (entry.isDirectory()) {
        visit(path)
      } else if (entry.isFile() && sourceExtension.test(entry.name)) {
        sources.push({ file: `src/${relative(root, path).split(sep).join("/")}`, source: readFileSync(path, "utf8") })
      }
    }
  }

  visit(root)
  return sources.sort((a, b) => a.file.localeCompare(b.file))
}

function paletteUtilities(file, source) {
  const findings = new Map()

  function check(text, line) {
    for (const utility of text.split(/\s+/)) {
      if (literalColorUtility.test(utility) && !utility.includes("var(") && !findings.has(utility)) {
        findings.set(utility, line)
      }
    }
  }

  if (file.endsWith(".css")) {
    for (const match of source.matchAll(/@apply\s+([^;]+);/g)) {
      check(match[1], source.slice(0, match.index).split("\n").length)
    }
  } else {
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true)

    function visit(node) {
      if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
        check(node.text, tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1)
      }
      ts.forEachChild(node, visit)
    }

    visit(tree)
  }

  return findings
}

export function inspectDesignSource(file, source, baseline = {}) {
  const findings = []
  for (const [token, count] of Object.entries(legacyTokenCounts(source))) {
    const permitted = baseline[file]?.[token] ?? 0
    if (count > permitted) {
      findings.push({ file, code: "legacy-token-growth", message: `${token}: ${count} occurrences, baseline ${permitted}` })
    }
  }

  for (const token of new Set(source.match(removedToken) ?? [])) {
    findings.push({ file, code: "removed-token", message: `${token} was removed in Phase 17` })
  }

  if (sharedPresentation.test(file)) {
    for (const [utility, line] of paletteUtilities(file, source)) {
      findings.push({ file, line, code: "literal-palette-color", message: `Use an MDS semantic color role for ${utility}` })
    }
  }

  return findings
}

function run() {
  const baseline = JSON.parse(readFileSync(baselinePath, "utf8")).files
  const sources = readDesignSources()
  const findings = sources.flatMap(({ file, source }) => inspectDesignSource(file, source, baseline))

  for (const { file, line, code, message } of findings) {
    console.error(`${file}${line ? `:${line}` : ""} [${code}] ${message}`)
  }

  if (findings.length) {
    console.error(`${findings.length} MDS drift findings. Review GOVERNANCE.md and the migration baseline.`)
    process.exitCode = 1
  } else {
    console.log(`MDS drift checks passed for ${sources.length} source files.`)
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  run()
}
