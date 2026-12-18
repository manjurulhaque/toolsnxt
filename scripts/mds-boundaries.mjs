import { dirname, relative, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"

const sourceRoot = fileURLToPath(new URL("../src/", import.meta.url))

function sourcePath(path) {
  return relative(sourceRoot, path).split(sep).join("/")
}

function within(path, directory) {
  return path === directory || path.startsWith(`${directory}/`)
}

const dependencyBoundaries = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      higherLayer: "MDS presentation modules must receive {{layer}} data and components through their callers.",
    },
  },
  create(context) {
    const filename = resolve(context.cwd, context.filename)
    const importer = sourcePath(filename)
    const primitive = within(importer, "components/ui") || within(importer, "components/layout")
    const composite = within(importer, "components/tools")
    const forbiddenLayers = ["app"]
    if (primitive || composite) forbiddenLayers.push("templates")
    if (primitive) forbiddenLayers.push("components/tools")

    function check(node) {
      const specifier = node?.type === "TemplateLiteral" && node.expressions.length === 0
        ? node.quasis[0].value.cooked
        : node?.value
      if (typeof specifier !== "string") return

      const target = specifier.startsWith("@/")
        ? resolve(sourceRoot, specifier.slice(2))
        : /^\.\.?\//.test(specifier)
          ? resolve(dirname(filename), specifier)
          : null
      if (!target) return

      const layer = forbiddenLayers.find((directory) => within(sourcePath(target), directory))
      if (layer) {
        context.report({ node, messageId: "higherLayer", data: { layer } })
      }
    }

    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => check(node.source),
      ExportAllDeclaration: (node) => check(node.source),
      ImportExpression: (node) => check(node.source),
      TSImportType: (node) => check(node.source),
      TSExternalModuleReference: (node) => check(node.expression),
      CallExpression(node) {
        if (node.callee.type === "Identifier" && node.callee.name === "require") {
          check(node.arguments[0])
        }
      },
    }
  },
}

export const mdsBoundaryConfig = {
  files: [
    "src/components/{ui,layout,tools}/**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}",
    "src/templates/**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}",
  ],
  plugins: { mds: { rules: { "dependency-boundaries": dependencyBoundaries } } },
  rules: { "mds/dependency-boundaries": "error" },
}
