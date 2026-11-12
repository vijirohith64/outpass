/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dsu: {
          maroon: {
            DEFAULT: "#4A151B",
            50: "#FDF5F6",
            100: "#FCE7E9",
            200: "#F7C6CB",
            300: "#EE98A2",
            400: "#DF5D6E",
            500: "#C63044",
            600: "#A21E31",
            700: "#7E1625",
            800: "#5C121D",
            900: "#4A151B",
            950: "#2B090E",
          },
          gold: {
            DEFAULT: "#C5A059",
            50: "#FBF8F1",
            100: "#F5EDDC",
            200: "#EBDBB8",
            300: "#DEC48E",
            400: "#D1AC65",
            500: "#C5A059",
            600: "#AB833C",
            700: "#86642A",
            800: "#654921",
            900: "#4D361B",
          },
          cream: {
            DEFAULT: "#FBF9F5",
            50: "#FFFFFF",
            100: "#FBF9F5",
            200: "#F5EFE4",
            300: "#EBE0CD",
            400: "#DECDB1",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-cinzel)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

