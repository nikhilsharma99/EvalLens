import tailwind from "@tailwindcss/vite";

export default {
  plugins: [tailwind()],
  test: { include: ["tests/*.test.jsx"], environment: "jsdom" },
};
