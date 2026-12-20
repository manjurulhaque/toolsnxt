"use client"

import { useMemo, useState } from "react"
import { Grid, Stack } from "@/components/layout/layout-primitives"
import { CopyButton, ResetButton } from "@/components/tools/actions"
import { CodeEditorWorkspace } from "@/components/tools/code-editor"
import { ToolActions } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { FormField, Input, Select } from "@/components/ui/field"
import { Checkbox } from "@/components/ui/selection-controls"

type TypeMode = "interface" | "type"
type Inference = {
  rootName: string
  typeMode: TypeMode
  readonlyFields: boolean
  declarations: Map<string, string>
  shapeNames: Map<string, string>
}

const typeModeOptions: Array<{ value: TypeMode; label: string }> = [
  { value: "interface", label: "interface" },
  { value: "type", label: "type" },
]

const sampleJson = `{
  "id": "tool_123",
  "title": "JSON to TypeScript",
  "published": true,
  "stats": {
    "views": 1280,
    "rating": 4.8
  },
  "tags": ["developer", "json", "typescript"],
  "authors": [
    {
      "name": "Ada Lovelace",
      "role": "Editor"
    }
  ],
  "updatedAt": null
}`

export function JsonToTypeScriptTool() {
  const [jsonText, setJsonText] = useState(sampleJson)
  const [rootName, setRootName] = useState("Root")
  const [typeMode, setTypeMode] = useState<TypeMode>("interface")
  const [readonlyFields, setReadonlyFields] = useState(false)
  const [message, setMessage] = useState("Paste JSON to infer TypeScript types.")

  const result = useMemo(
    () => generateTypes(jsonText, sanitizeTypeName(rootName) || "Root", typeMode, readonlyFields),
    [jsonText, readonlyFields, rootName, typeMode],
  )

  function clearAll() {
    setJsonText("")
    setMessage("Workspace cleared.")
  }

  function loadSample() {
    setJsonText(sampleJson)
    setRootName("Root")
    setTypeMode("interface")
    setReadonlyFields(false)
    setMessage("Sample JSON loaded.")
  }

  return (
    <CodeEditorWorkspace
      source={{
        field: {
          id: "json-types-input",
          label: "JSON input",
          value: jsonText,
          onChange: (value) => {
            setJsonText(value)
            setMessage("JSON updated.")
          },
          rows: 16,
          placeholder: '{ "id": 1, "name": "Ada" }',
        },
        actions: (
          <ToolActions gap={2}>
            <ResetButton type="button" label="Clear" onClick={clearAll} />
            <Button variant="secondary" onClick={loadSample}>Load Sample</Button>
          </ToolActions>
        ),
      }}
      validation={{
        state: result.error ? "invalid" : result.output ? "valid" : "empty",
        label: result.error ? "Invalid JSON" : result.typeCount + " types",
        message: result.error ?? message,
      }}
      result={{
        title: "TypeScript Output",
        controls: (
          <Stack gap={2}>
            <Grid gap={3} tabletColumns={2}>
              <FormField
                id="root-name"
                label="Root type name"
                renderControl={(attributes) => (
                  <Input
                    {...attributes}
                    value={rootName}
                    onChange={(event) => {
                      setRootName(event.currentTarget.value)
                      setMessage("Root type name updated.")
                    }}
                  />
                )}
              />
              <FormField
                id="type-mode"
                label="Declaration"
                renderControl={(attributes) => (
                  <Select
                    {...attributes}
                    value={typeMode}
                    onChange={(event) => {
                      setTypeMode(event.currentTarget.value === "type" ? "type" : "interface")
                      setMessage("Declaration style updated.")
                    }}
                  >
                    {typeModeOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                  </Select>
                )}
              />
            </Grid>
            <Checkbox
              label="Use readonly properties"
              checked={readonlyFields}
              onChange={(event) => {
                setReadonlyFields(event.currentTarget.checked)
                setMessage("Readonly setting updated.")
              }}
            />
          </Stack>
        ),
        field: {
          id: "typescript-output",
          label: "Generated TypeScript",
          value: result.output,
          rows: 17,
          placeholder: "Generated TypeScript will appear here...",
        },
        actions: (
          <ToolActions>
            <CopyButton
              label="Copy Types"
              variant="primary"
              value={result.output}
              announce={false}
              onEmpty={() => setMessage("Add valid JSON before copying.")}
              onResult={(copied) => setMessage(copied
                ? "TypeScript copied."
                : "Copy failed. Select the output and copy it manually.")}
            />
          </ToolActions>
        ),
      }}
    />
  )
}

export function generateTypes(value: string, rootName: string, typeMode: TypeMode, readonlyFields: boolean) {
  if (!value.trim()) {
    return { output: "", error: null, typeCount: 0 }
  }

  try {
    const parsedJson: unknown = JSON.parse(value)
    const declarations = new Map<string, string>()
    const inference: Inference = { rootName, typeMode, readonlyFields, declarations, shapeNames: new Map() }
    const rootType = inferType(parsedJson, rootName, inference, true)

    if (!declarations.has(rootName)) {
      declarations.set(rootName, `export type ${rootName} = ${rootType}`)
    }

    return {
      output: Array.from(declarations.values()).join("\n\n"),
      error: null,
      typeCount: declarations.size,
    }
  } catch (error) {
    return {
      output: "",
      error: error instanceof Error ? error.message : "Invalid JSON.",
      typeCount: 0,
    }
  }
}

function inferType(
  value: unknown,
  typeName: string,
  inference: Inference,
  isRoot = false,
): string {
  if (value === null) {
    return "null"
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return "unknown[]"
    }

    const itemTypes = Array.from(
      new Set(value.map((item) => inferType(item, singularize(typeName), inference))),
    )
    const union = itemTypes.length === 1 ? itemTypes[0] : `(${itemTypes.join(" | ")})`
    return `${union}[]`
  }

  if (typeof value === "object") {
    const safeTypeName = sanitizeTypeName(typeName)
    const { rootName, typeMode, readonlyFields, declarations, shapeNames } = inference
    const entries = Object.entries(value as Record<string, unknown>)
    const lines = entries.map(([key, item]) => {
      const childTypeName = sanitizeTypeName(`${safeTypeName}${toPascalCase(key)}`)
      const optional = item === null ? "?" : ""
      const propertyName = isValidIdentifier(key) ? key : JSON.stringify(key)
      const itemType = inferType(item, childTypeName, inference)
      return `  ${readonlyFields ? "readonly " : ""}${propertyName}${optional}: ${itemType};`
    })

    const shape = JSON.stringify([safeTypeName, [...lines].sort()])
    let name = safeTypeName
    if (!isRoot) {
      const existingName = shapeNames.get(shape)
      if (existingName) return existingName

      for (let suffix = 2; name === rootName || declarations.has(name); suffix += 1) {
        name = `${safeTypeName}${suffix}`
      }
      shapeNames.set(shape, name)
    }

    const body = lines.length > 0 ? lines.join("\n") : "  [key: string]: unknown;"
    const declaration =
      typeMode === "interface"
        ? `export interface ${name} {\n${body}\n}`
        : `export type ${name} = {\n${body}\n}`
    declarations.set(name, declaration)

    return name
  }

  if (typeof value === "string") {
    return "string"
  }

  if (typeof value === "number") {
    return "number"
  }

  if (typeof value === "boolean") {
    return "boolean"
  }

  return "unknown"
}

function sanitizeTypeName(value: string) {
  const name = toPascalCase(value).replace(/^[^A-Z]+/i, "")
  return name || "Root"
}

function toPascalCase(value: string) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join("")
}

function singularize(value: string) {
  return value.endsWith("s") ? value.slice(0, -1) : `${value}Item`
}

function isValidIdentifier(value: string) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(value)
}
