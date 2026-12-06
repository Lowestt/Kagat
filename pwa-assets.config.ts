import { defineConfig, minimal2023Preset } from "@vite-pwa/assets-generator/config"

// Generates the PNG app icons from public/favicon.svg: `npm run icons`
export default defineConfig({
  headLinkOptions: { preset: "2023" },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: "#0a6c87" } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: "#0a6c87" } },
  },
  images: ["public/favicon.svg"],
})
