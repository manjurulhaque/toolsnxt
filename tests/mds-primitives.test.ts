import assert from "node:assert/strict"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Toast, ToastContainer } from "../src/components/toast"
import { Button, IconButton } from "../src/components/ui/button"
import { Accordion } from "../src/components/ui/accordion"
import { Combobox } from "../src/components/ui/combobox"
import { Dialog } from "../src/components/ui/dialog"
import { FormField, Input, Select, Textarea } from "../src/components/ui/field"
import { Alert, Progress, Skeleton } from "../src/components/ui/feedback"
import { DropdownMenu, Popover } from "../src/components/ui/popup"
import { Checkbox, RadioGroup, Slider, Switch } from "../src/components/ui/selection-controls"
import { Separator } from "../src/components/ui/surface"
import { Tabs } from "../src/components/ui/tabs"
import { Tooltip } from "../src/components/ui/tooltip"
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

test("selection controls retain native values, labels, and disabled state", () => {
  const checkbox = renderToStaticMarkup(createElement(Checkbox, { name: "sort", label: "Sort keys", defaultChecked: true }))
  assert.match(checkbox, /<label.*type="checkbox".*name="sort".*checked="".*Sort keys/)

  const toggle = renderToStaticMarkup(createElement(Switch, { label: "Preserve alpha", disabled: true }))
  assert.match(toggle, /<input(?=[^>]*role="switch")(?=[^>]*\bdisabled="")/)
  assert.match(toggle, /Preserve alpha/)

  const radio = renderToStaticMarkup(createElement(RadioGroup<string>, {
    name: "card",
    legend: "Card type",
    defaultValue: "summary",
    options: [{ value: "summary", label: "Summary" }, { value: "large", label: "Large image", disabled: true }],
  }))
  assert.match(radio, /<legend[^>]*>Card type<\/legend>/)
  assert.equal([...radio.matchAll(/name="card"/g)].length, 2)
  assert.match(radio, /<input(?=[^>]*checked="")(?=[^>]*value="summary")/)
  assert.match(radio, /<input(?=[^>]*disabled="")(?=[^>]*value="large")/)

  const select = renderToStaticMarkup(createElement(Select, { defaultValue: "follow", "aria-label": "Robots" },
    createElement("option", { value: "follow" }, "Follow")))
  assert.match(select, /aria-label="Robots"/)
  assert.match(select, /<option value="follow" selected="">Follow/)

  const slider = renderToStaticMarkup(createElement(Slider, { min: 0.45, max: 1, step: 0.01, defaultValue: 0.8, "aria-valuetext": "80%" }))
  assert.match(slider, /type="range"/)
  for (const attribute of ['min="0.45"', 'max="1"', 'step="0.01"', 'value="0.8"', 'aria-valuetext="80%"']) {
    assert.ok(slider.includes(attribute))
  }
})

test("combobox renders its selected label and submits only the committed value", () => {
  const combo = renderToStaticMarkup(createElement(Combobox, {
    id: "zone",
    "aria-label": "Time zone",
    name: "zone",
    options: [{ value: "America/New_York", label: "America/New York" }],
    value: "America/New_York",
    onValueChange: () => {},
  }))
  assert.match(combo, /role="combobox"/)
  assert.match(combo, /aria-expanded="false"/)
  assert.match(combo, /value="America\/New York"/)
  assert.match(combo, /<input(?=[^>]*type="hidden")(?=[^>]*name="zone")(?=[^>]*value="America\/New_York")/)
  assert.doesNotMatch(combo, /\saria-activedescendant=/)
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

test("accordion and tooltip expose their native disclosure and description", () => {
  const details = renderToStaticMarkup(createElement(Accordion, { summary: "Question" }, "Answer"))
  assert.match(details, /^<details[^>]*><summary[^>]*>Question<\/summary>/)
  assert.match(details, />Answer<\/div><\/details>/)

  const tooltip = renderToStaticMarkup(createElement(Tooltip, {
    text: "Keyboard shortcut",
    renderTrigger: (id) => createElement("button", { "aria-describedby": id }, "Shortcuts"),
  }))
  const description = tooltip.match(/aria-describedby="([^"]+)"/)?.[1]
  assert.ok(description)
  assert.ok(tooltip.includes(`id="${description}" role="tooltip" hidden=""`))
})

test("overlays render closed and advertise their interaction roles", () => {
  const dialog = renderToStaticMarkup(createElement(Dialog, { labelledBy: "title", onClose: () => {} }, "Settings"))
  assert.match(dialog, /^<dialog[^>]*aria-labelledby="title"/)
  assert.doesNotMatch(dialog, /\sopen(?:=|\s)/)

  const popover = renderToStaticMarkup(createElement(Popover, {
    label: "Settings",
    trigger: "Settings",
  }, "Options"))
  assert.match(popover, /aria-haspopup="dialog" aria-expanded="false"/)
  assert.doesNotMatch(popover, /role="dialog"/)

  const menu = renderToStaticMarkup(createElement(DropdownMenu, {
    label: "Actions",
    items: [{ id: "copy", label: "Copy", onSelect: () => {} }],
  }))
  assert.match(menu, /aria-haspopup="menu" aria-expanded="false"/)
  assert.doesNotMatch(menu, /role="menuitem"/)
})

test("tabs pair the selected tab with the visible panel", () => {
  const view = renderToStaticMarkup(createElement(Tabs, {
    label: "Output",
    defaultTab: "html",
    tabs: [
      { id: "preview", label: "Preview", panel: "Rendered content" },
      { id: "html", label: "HTML", panel: "Source" },
    ],
  }))
  assert.match(view, /role="tablist" aria-label="Output"/)
  const selected = view.match(/role="tab" id="([^"]+)" aria-controls="([^"]+)" aria-selected="true" tabindex="0"/i)
  assert.ok(selected)
  assert.ok(view.includes(`role="tabpanel" id="${selected[2]}" aria-labelledby="${selected[1]}" tabindex="0"`))
  assert.match(view, /aria-labelledby="[^"]+-preview" hidden=""/)
})

test("feedback distinguishes persistent content, polite updates, and urgent alerts", () => {
  const inline = renderToStaticMarkup(createElement(Alert, { tone: "error" }, "Try a different file."))
  assert.doesNotMatch(inline, /\srole=|aria-live=/)
  assert.match(inline, /Try a different file\./)
  const status = renderToStaticMarkup(createElement(Alert, { announce: "polite" }, "Ready."))
  assert.match(status, /role="status"/)
  const urgent = renderToStaticMarkup(createElement(Alert, { tone: "error", announce: "assertive" }, "Upload failed."))
  assert.match(urgent, /role="alert"/)
  assert.doesNotMatch(urgent, /aria-live=/)

  const regions = renderToStaticMarkup(createElement(ToastContainer))
  assert.match(regions, /role="status" aria-atomic="true"/)
  assert.match(regions, /role="alert" aria-atomic="true"/)
  assert.doesNotMatch(regions, /Dismiss notification/)

  const toast = renderToStaticMarkup(createElement(Toast, {
    item: { id: "one", message: "Copy failed.", type: "error" },
    origin: null,
    onDismiss: () => {},
  }))
  assert.match(toast, /Copy failed\./)
  assert.match(toast, /aria-label="Dismiss notification"/)
  assert.doesNotMatch(toast, /\srole=|aria-live=/)
})

test("progress retains native values and decorative skeletons stay out of the accessibility tree", () => {
  const determinate = renderToStaticMarkup(createElement(Progress, { "aria-label": "Compression", value: 2, max: 5 }))
  assert.match(determinate, /^<progress/)
  assert.match(determinate, /aria-label="Compression"/)
  assert.match(determinate, /value="2"/)
  assert.match(determinate, /max="5"/)

  const indeterminate = renderToStaticMarkup(createElement(Progress, { "aria-labelledby": "working" }))
  assert.match(indeterminate, /aria-labelledby="working"/)
  assert.doesNotMatch(indeterminate, /\svalue=/)

  const placeholder = renderToStaticMarkup(createElement(Skeleton, { className: "size-16" }))
  assert.match(placeholder, /aria-hidden="true"/)
  assert.match(placeholder, /size-16/)
})
