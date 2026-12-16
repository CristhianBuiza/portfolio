import { defineConfig } from "astro/config";
export default defineConfig({
  output: "static",
  build: { inlineStylesheets: "always" },
  devToolbar: { enabled: false },
  vite: {
    build: {
      modulePreload: false,
      assetsInlineLimit: 0,
      rolldownOptions: {
        output: { codeSplitting: { groups: [{ name: "three-core", test: /three[.]core[.]js$/ }] } },
      },
    },
  },
});
