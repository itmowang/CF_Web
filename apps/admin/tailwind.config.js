/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      borderRadius: {
        'none': '0',
        DEFAULT: '0',
      },
    },
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [
      {
        light: {
          ...require("daisyui/src/theming/themes")["light"],
          primary: "#0078d4",
          "primary-focus": "#005a9e",
          "primary-content": "#ffffff",
          secondary: "#00b7c3",
          accent: "#8764b8",
          neutral: "#2b2b2b",
          "base-100": "#f3f3f3",
          "base-200": "#e5e5e5",
          "base-300": "#d4d4d4",
          info: "#0078d4",
          success: "#107c10",
          warning: "#ff8c00",
          error: "#e81123",
          "--rounded-box": "0",
          "--rounded-btn": "0",
          "--rounded-badge": "0",
        },
        dark: {
          ...require("daisyui/src/theming/themes")["dark"],
          primary: "#0078d4",
          "primary-focus": "#005a9e",
          "primary-content": "#ffffff",
          secondary: "#00b7c3",
          accent: "#8764b8",
          neutral: "#2b2b2b",
          "base-100": "#1f1f1f",
          "base-200": "#2d2d2d",
          "base-300": "#3a3a3a",
          info: "#0078d4",
          success: "#107c10",
          warning: "#ff8c00",
          error: "#e81123",
          "--rounded-box": "0",
          "--rounded-btn": "0",
          "--rounded-badge": "0",
        },
      },
    ],
  },
};
