import assert from "node:assert/strict"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Button, IconButton } from "../src/components/ui/button"
import { FormField, Input, Textarea } from "../src/components/ui/field"
import { Separator } from "../src/components/ui/surface"
import { copyToClipboard } from "../src/lib/browser-actions"

test("actions retain native button behavior and accessible names while loading", () => {
  const ready = renderToStaticMarkup(createElement(Button, null, "Copy tags"))
  assert.match(ready, /type="button"/)
  assert.doesNotMatch(ready, /\sdisabled=|aria-busy=/)

  const loading = renderToStaticMarkup(createElement(Button, { type: "submit", loading: true }, "Copy tags"))
  assert.match(loading, /type="submit"/)
  assert.match(loading, /\sdisabled=""/)
  assert.match(loading, /aria-busy="true"/)
  assert.match(loading, />Copy tags</)

  const icon = renderToStaticMarkup(createElement(IconButton, {
    "aria-label": "Expand preview",
    icon: createElement("svg"),
  }))
  assert.match(icon, /aria-label="Expand preview"/)
  assert.match(icon, /aria-hidden="true"/)
})

test("field labels, descriptions, and errors point to the native control", () => {
  const field = renderToStaticMarkup(createElement(FormField, {
    id: "title",
    label: "Title",
    description: "Used in search previews.",
    error: "Enter a title.",
    describedBy: "additional-help",
    renderControl: (attributes) => createElement(Input, { ...attributes, required: true }),
  }))
  assert.match(field, /for="title"/)
  assert.match(field, /aria-describedby="additional-help title-description title-error"/)
  assert.match(field, /aria-invalid="true"/)
  assert.match(field, /id="title-description"/)
  assert.match(field, /id="title-error"/)
  assert.match(field, /required=""/)

  const result = renderToStaticMarkup(createElement(FormField, {
    id: "result",
    label: "Result",
    renderControl: (attributes) => createElement(Textarea, { ...attributes, value: "Output", readOnly: true }),
  }))
  assert.match(result, /for="result"/)
  assert.match(result, /readOnly=""/i)
  assert.doesNotMatch(result, /\saria-(?:invalid|describedby)=/)
})

test("separators provide orientation and can be decorative", () => {
  const vertical = renderToStaticMarkup(createElement(Separator, { orientation: "vertical" }))
  assert.match(vertical, /^<hr/)
  assert.match(vertical, /aria-orientation="vertical"/)
  const decorative = renderToStaticMarkup(createElement(Separator, { orientation: "vertical", decorative: true }))
  assert.match(decorative, /aria-hidden="true"/)
  assert.doesNotMatch(decorative, /aria-orientation/)
})

test("clipboard reports the outcome of the write", async (context) => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "navigator")
  let written = ""
  let fail = false
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      clipboard: {
        async writeText(value: string) {
          if (fail) throw new Error("Clipboard unavailable")
          written = value
        },
      },
    },
  })
  context.after(() => {
    if (descriptor) Object.defineProperty(globalThis, "navigator", descriptor)
    else Reflect.deleteProperty(globalThis, "navigator")
  })

  assert.equal(await copyToClipboard("generated tags"), true)
  assert.equal(written, "generated tags")
  fail = true
  assert.equal(await copyToClipboard("replacement"), false)
  assert.equal(written, "generated tags")
})
