import type { Config } from "tailwindcss";

const config: Config = {
  // Tailwind v4 no longer needs content globs for default usage,
  // but we provide a minimal config so tools like shadcn/ui can validate.
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;



