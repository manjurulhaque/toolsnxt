import assert from "node:assert/strict"
import test from "node:test"
import { markdownToHtml } from "../src/app/markdown-previewer/markdown-previewer-tool"
import { analyticsAllowed, hasPrivacyOptOut } from "../src/lib/analytics"

test("Markdown preview emits no image source until remote images are enabled", () => {
  const imageUrl = "https://images.example.com/large_cover.png?a=1&b=2"
  const markdown = `# **![A <cover>](${imageUrl})**\n\n` +
    `> ![](${imageUrl})\n\n- ![Cover](${imageUrl})`
  const blocked = markdownToHtml(markdown, false)
  assert.doesNotMatch(blocked, /<img|images\.example\.com/)
  assert.match(blocked, /<strong><span>Remote image hidden \(A &lt;cover&gt;\)<\/span><\/strong>/)

  const loaded = markdownToHtml(markdown)
  assert.equal(loaded.match(/<img /g)?.length, 3)
  assert.match(loaded, /large_cover\.png\?a=1&amp;b=2/)
  assert.match(loaded, /alt="A &lt;cover&gt;" referrerpolicy="no-referrer"/)
  for (const showImages of [true, false]) {
    const literal = markdownToHtml(`\`![](${imageUrl})\`\n\n<img src="${imageUrl}">`, showImages)
    assert.doesNotMatch(literal, /<img/)
    assert.match(literal, /<code>!\[\]/)
  }
})

test("analytics respects GPC and DNT and stays disabled during server rendering", () => {
  assert.equal(analyticsAllowed(), false)
  assert.equal(hasPrivacyOptOut({ globalPrivacyControl: true, doNotTrack: "0" }), true)
  assert.equal(hasPrivacyOptOut({ doNotTrack: "1" }), true)
  assert.equal(hasPrivacyOptOut({ msDoNotTrack: "1" }), true)
  assert.equal(hasPrivacyOptOut({}, "yes"), true)
  assert.equal(hasPrivacyOptOut({ globalPrivacyControl: false, doNotTrack: "0" }), false)
  assert.equal(hasPrivacyOptOut({ doNotTrack: null }), false)
})
