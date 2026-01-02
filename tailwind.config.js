/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // VisionAid Color Palette
        'navy': {
          900: '#0A1628',
          800: '#0F1E33',
          700: '#1A2332',
          600: '#243447',
        },
        'cyan': {
          400: '#00D9FF',
          500: '#00A8FF',
          600: '#0088CC',
        },
        'slate': {
          400: '#A0AEC0',
          500: '#718096',
          600: '#4A5568',
        },
      },
      fontFamily: {
        'space-grotesk': ['SpaceGrotesk-Bold', 'System'],
        'jetbrains': ['JetBrainsMono-Medium', 'monospace'],
        'plex-mono': ['IBMPlexMono-Light', 'monospace'],
      },
    },
  },
  plugins: [],
};
