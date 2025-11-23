import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        "skillpilot-blue": "#1e3a5f",
        "skillpilot-teal": "#14b8a6",
        "skillpilot-light": "#f5f7fa",
      },
    },
  },
  plugins: [],
};
export default config;
