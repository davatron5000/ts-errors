import { defineEcConfig } from "astro-expressive-code";
import ecTwoSlash from "expressive-code-twoslash";

export default defineEcConfig({
  themes: ["github-dark"],
  plugins: [
    ecTwoSlash({
      // Render diagnostics as inline squiggles instead of throwing the build
      // when an example produces an (expected) compiler error.
      twoslashOptions: {
        handbookOptions: { noErrorValidation: true },
      },
    }),
  ],
  styleOverrides: {
    codeBackground: "#0b1b2e",
    borderColor: "#1e3a5f",
    borderRadius: "0.6rem",
    codeFontFamily:
      "'Cascadia Code', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
    codeFontSize: "0.9rem",
  },
  defaultProps: {
    showLineNumbers: false,
  },
});
