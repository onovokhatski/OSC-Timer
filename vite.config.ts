// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig(({ mode }) => {
    const isDev = mode === "development";

    return {
        plugins: [react()],

        // В проде Electron грузит файл локально, поэтому относительные пути обязательны
        base: "./",

        resolve: {
            alias: {
                "@": path.resolve(__dirname, "src"),
            },
        },

        server: {
            port: 5173,
            strictPort: true,
        },

        build: {
            outDir: "dist",
            emptyOutDir: true,

            // чтобы timer.html, favicon и т.п. лежали рядом как статик
            assetsDir: "assets",

            // rollupOptions: {
            //     // index.html — основной вход, timer.html копируется из public автоматически
            //     input: {
            //         main: path.resolve(__dirname, "index.html"),
            //     },
            // },
            rollupOptions: {
                input: {
                    main: path.resolve(__dirname, "index.html"),
                    timer: path.resolve(__dirname, "timer.html"),
                }
            }
        },

        // удобно для дебага в прод-renderer
        define: {
            __DEV__: JSON.stringify(isDev),
        },
    };
});
