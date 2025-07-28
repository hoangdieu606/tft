import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // Thêm một cấu hình mới để tắt quy tắc no-explicit-any
  {
    files: ["**/*.ts", "**/*.tsx"], // Áp dụng cho các file TypeScript/TSX
    rules: {
      "@typescript-eslint/no-explicit-any": "off", // Tắt cảnh báo 'any'
    },
  },
];

export default eslintConfig;
