import type { Config } from "tailwindcss";

// Every colour, face, size and radius points at a Hum token in app/tokens.css.
// shadcn's own names (background, primary, muted, accent…) are mapped onto
// those tokens in app/globals.css, so the components keep their class names.
const token = (name: string) => `var(--${name})`;

const config = {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  // Hallmark's .container (globals.css) replaces Tailwind's breakpoint container.
  corePlugins: { container: false },
  theme: {
    extend: {
      colors: {
        // Hum roles
        paper: { DEFAULT: token("color-paper"), 2: token("color-paper-2"), 3: token("color-paper-3") },
        ink: { DEFAULT: token("color-ink"), 2: token("color-ink-2"), soft: token("color-muted") },
        rule: token("color-rule"),
        brand: { DEFAULT: token("color-accent"), deep: token("color-accent-deep"), ink: token("color-accent-ink") },
        link: token("color-accent-2"),
        coral: token("color-accent-3"),
        mint: { DEFAULT: token("color-mint"), deep: token("color-mint-deep") },
        stock: token("color-card"),
        edge: token("color-edge"),
        kraft: token("color-kraft"),
        sugar: token("color-sugar"),
        sun: { DEFAULT: token("color-sun"), deep: token("color-sun-deep"), ink: token("color-sun-ink") },
        // shadcn names, mapped in globals.css
        border: token("border"),
        input: token("input"),
        ring: token("ring"),
        background: token("background"),
        foreground: token("foreground"),
        primary: { DEFAULT: token("primary"), foreground: token("primary-foreground") },
        secondary: { DEFAULT: token("secondary"), foreground: token("secondary-foreground") },
        destructive: { DEFAULT: token("destructive"), foreground: token("destructive-foreground") },
        muted: { DEFAULT: token("muted"), foreground: token("muted-foreground") },
        accent: { DEFAULT: token("accent"), foreground: token("accent-foreground") },
        popover: { DEFAULT: token("popover"), foreground: token("popover-foreground") },
        card: { DEFAULT: token("card"), foreground: token("card-foreground") },
      },
      fontFamily: {
        sans: [token("font-body")],
        display: [token("font-display")],
        mono: [token("font-outlier")],
      },
      fontSize: {
        xs: token("text-xs"),
        sm: token("text-sm"),
        md: token("text-md"),
        base: token("text-md"),
        lg: token("text-lg"),
        xl: token("text-xl"),
        "2xl": token("text-2xl"),
        "3xl": token("text-3xl"),
        lead: token("text-lead"),
        title: token("text-title"),
        section: token("text-section"),
        "display-s": token("text-display-s"),
        display: token("text-display"),
      },
      borderRadius: {
        card: token("radius-card"),
        stock: token("radius-stock"),
        input: token("radius-input"),
        pill: token("radius-pill"),
        lg: token("radius-card"),
        md: token("radius-stock"),
        sm: token("radius-input"),
      },
      spacing: {
        "3xs": token("space-3xs"),
        "2xs": token("space-2xs"),
      },
      maxWidth: {
        container: token("container"),
      },
      transitionTimingFunction: {
        snap: token("ease-snap"),
        spring: token("ease-spring"),
        out: token("ease-out"),
      },
      transitionDuration: {
        micro: "120ms",
        short: "220ms",
      },
      keyframes: {
        "accordion-down": { from: { opacity: "0" }, to: { opacity: "1" } },
        "accordion-up": { from: { opacity: "1" }, to: { opacity: "0" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
