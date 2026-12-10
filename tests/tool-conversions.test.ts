import assert from "node:assert/strict"
import test from "node:test"
import jsQR from "jsqr"
import ts from "typescript"
import { transformBase64 } from "../src/app/base64-encoder-decoder/base64-encoder-decoder-tool"
import { convertCsvToJson } from "../src/app/csv-to-json/csv-to-json-tool"
import { generateTypes } from "../src/app/json-to-typescript/json-to-typescript-tool"
import { createQrCode, renderQrSvg } from "../src/app/qr-code-generator/qr-code-generator-tool"

test("Base64 encodes typed text verbatim and keeps uploaded bytes encoded once", () => {
  assert.equal(transformBase64("test", "encode", "plain").output, "dGVzdA==")
  assert.equal(transformBase64("a b c d", "encode", "plain").output, "YSBiIGMgZA==")
  assert.equal(transformBase64(" \n", "encode", "plain").output, "IAo=")
  assert.equal(transformBase64("☀", "encode", "plain").output, "4piA")
  assert.equal(
    transformBase64("AP8Q", "encode", "data-url", "application/octet-stream").output,
    "data:application/octet-stream;base64,AP8Q",
  )
  assert.equal(transformBase64("AP8Q", "encode", "plain", "application/octet-stream").output, "AP8Q")
  assert.equal(transformBase64("data:text/plain;base64,dGVzdA==", "decode", "plain").output, "test")
})

test("CSV blocks lossy object exports and Rows keeps duplicate columns and extra cells", () => {
  const objectOptions = { hasHeaders: true, outputMode: "objects", trimValues: true } as const
  const duplicateCsv = "item,price,price\nbook,12,18"
  const extraCellsCsv = "item,price\nbook,12,18"

  for (const outputMode of ["objects", "min"] as const) {
    const options = { ...objectOptions, outputMode }
    const duplicate = convertCsvToJson(duplicateCsv, options)
    assert.match(duplicate.error ?? "", /Duplicate header "price"/)
    assert.equal(duplicate.output, "")
    const extraCells = convertCsvToJson(extraCellsCsv, options)
    assert.match(extraCells.error ?? "", /Data row 1 has more cells than the header/)
    assert.equal(extraCells.output, "")
  }

  for (const csv of [duplicateCsv, extraCellsCsv]) {
    const rows = convertCsvToJson(csv, { ...objectOptions, outputMode: "array" })
    assert.equal(rows.error, null)
    assert.deepEqual(JSON.parse(rows.output), csv.split("\n").map((line) => line.split(",")))
  }

  assert.match(convertCsvToJson(",column_1\nx,y", objectOptions).error ?? "", /Duplicate header "column_1"/)
  assert.match(convertCsvToJson("item\n,", objectOptions).error ?? "", /more cells than the header/)
  assert.equal(convertCsvToJson("__proto__,value\nx", objectOptions).output, '[\n  {\n    "__proto__": "x",\n    "value": ""\n  }\n]')
})

test("generated TypeScript accepts every item in heterogeneous and nested arrays", () => {
  const sample = JSON.stringify([
    { id: 1, children: [{ label: "x" }, { count: 1 }], "a-b": { label: "x" }, "a b": { count: 1 } },
    { name: "Alice", children: [{ count: 2 }] },
    { id: "text", children: ["x", null] },
  ])
  const declarations = [
    generateTypes('[{"id":1},{"name":"Alice"}]', "AuditInput", "interface", false),
    generateTypes(sample, "Records", "type", true),
    generateTypes('[{"a":1,"b":true},{"b":false,"a":2}]', "SameShape", "interface", false),
  ]
  for (const result of declarations) assert.equal(result.error, null)
  assert.equal(declarations[2].typeCount, 2)

  const fileName = "generated-types-fixture.ts"
  const fixture = [
    ...declarations.map(({ output }) => output),
    'const auditInput: AuditInput = [{"id":1},{"name":"Alice"}]',
    `const records: Records = ${sample}`,
    '// @ts-expect-error A boolean id does not match any object in the sample.',
    'const invalid: AuditInput = [{ id: true }]',
  ].join("\n")
  const options: ts.CompilerOptions = { strict: true, noEmit: true, types: [] }
  const host = ts.createCompilerHost(options)
  const defaultGetSourceFile = host.getSourceFile.bind(host)
  host.getSourceFile = (name, languageVersion, ...rest) => name === fileName
    ? ts.createSourceFile(name, fixture, languageVersion, true)
    : defaultGetSourceFile(name, languageVersion, ...rest)
  const program = ts.createProgram([fileName], options, host)
  const diagnostics = ts.getPreEmitDiagnostics(program)
  assert.deepEqual(diagnostics.map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n")), [])
})

test("an independent QR decoder reads SVG exports for short, long, and UTF-8 payloads", () => {
  const long = "abcdefghijklmnopqrstuvwxyz0123456789".repeat(4).slice(0, 140)
  const samples = ["https://www.manjurul.com", long, "Café 🌍".repeat(12), "x".repeat(232)]
  for (const sample of samples) {
    const code = createQrCode(sample)
    if (sample === long) assert.equal(code.version, 7)

    const svg = renderQrSvg(code, "#000000", "#ffffff", 4, 8)
    const width = Number(svg.match(/<svg[^>]+width="(\d+)"/)?.[1])
    assert.ok(width > 0)
    const pixels = new Uint8ClampedArray(width * width * 4).fill(255)
    for (const [, x, y, w, h] of svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"\s*\/>/g)) {
      for (let row = Number(y); row < Number(y) + Number(h); row += 1) {
        for (let column = Number(x); column < Number(x) + Number(w); column += 1) {
          const start = (row * width + column) * 4
          pixels.fill(0, start, start + 3)
        }
      }
    }
    assert.equal(jsQR(pixels, width, width, { inversionAttempts: "dontInvert" })?.data, sample)
  }
  assert.throws(() => createQrCode("é".repeat(117)), /232 UTF-8 bytes/)
})
