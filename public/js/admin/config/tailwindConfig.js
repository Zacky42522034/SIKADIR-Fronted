export const tailwindConfig = {
  theme: {
    extend: {
      colors: {
        "brand-gray": "#707278",
        "brand-red": "#D21D24",
        "brand-red-dark": "#b01a20",
      },
      animation: {
        "slide-down": "slideDown 0.3s ease-out",
        "fade-in": "fadeIn 0.3s ease-out",
      },
      keyframes: {
        slideDown: {
          "0%": {
            opacity: "0",
            transform: "translateY(-10px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
};