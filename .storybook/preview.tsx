import type { Preview } from "@storybook/react-vite"
import "./preview.css"

const preview: Preview = {
  tags: ["autodocs"],
  initialGlobals: { mdsTheme: "light", a11y: { manual: true } },
  globalTypes: {
    mdsTheme: {
      description: "MDS color theme",
      toolbar: { icon: "mirror", items: ["light", "dark", "system"], dynamicTitle: true },
    },
  },
  decorators: [
    (Story, context) => (
      <main data-mds-theme={context.globals.mdsTheme} className="min-h-dvh p-mds-4 sm:p-mds-8">
        <Story />
      </main>
    ),
  ],
  parameters: {
    layout: "fullscreen",
    a11y: { context: "main" },
    docs: { codePanel: true },
  },
}

export default preview
