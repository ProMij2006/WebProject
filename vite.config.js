import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";

// Собираем один файл js/app.js (IIFE) + js/app.js.map для подключения обычным <script>.
// `npm run build`     — режим development: без минификации, с sourcemap (сборка для разработчика)
// `npm run build:min` — минифицированная сборка, sourcemap тоже кладётся рядом
export default defineConfig(function ({mode}) {
    const isDev = mode === "development";
    return {
        plugins: [react()],
        publicDir: false,
        define: {
            "process.env.NODE_ENV": JSON.stringify(isDev ? "development" : "production")
        },
        build: {
            outDir: "js",
            emptyOutDir: false, // в js/ лежит ещё main.js — его не трогаем
            sourcemap: true,
            minify: isDev ? false : "esbuild",
            target: "es2018",
            lib: {
                entry: "src/main.jsx",
                name: "DrupalCoderApp",
                formats: ["iife"],
                fileName: function () {
                    return "app.js";
                }
            }
        }
    };
});
