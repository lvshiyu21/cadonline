import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";

function isDiagramVendorModule(id: string): boolean {
  const n = id.replace(/\\/g, "/");
  if (!n.includes("node_modules")) return false;
  return (
    n.includes("/mermaid/") ||
    n.includes("/@mermaid-js/") ||
    n.includes("/cytoscape") ||
    n.includes("/katex/") ||
    n.includes("/d3/") ||
    n.includes("/d3-") ||
    n.includes("/dagre") ||
    n.includes("/dompurify/") ||
    n.includes("/roughjs/") ||
    n.includes("/khroma/") ||
    n.includes("/@braintree/sanitize-url") ||
    n.includes("/@iconify/utils") ||
    n.includes("/@upsetjs/") ||
    n.includes("/elkjs") ||
    n.includes("/dayjs/") ||
    n.includes("/uuid/") ||
    n.includes("/stylis/") ||
    n.includes("/ts-dedent/")
  );
}

function createApiProxy() {
  return {
    "/api/ai": {
      target: "http://127.0.0.1:8080",
      changeOrigin: true,
    },
    "/api/v1": {
      target: "http://127.0.0.1:8080",
      changeOrigin: true,
    },
    "/api": {
      target: "http://127.0.0.1:10020",
      changeOrigin: true,
    },
  };
}

function createLocalDevEntryPlugin() {
  return {
    name: "local-dev-entry",
    configureServer(server: {
      middlewares: {
        use: (handler: (req: { url?: string }, _res: unknown, next: () => void) => void) => void;
      };
    }) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === "/" || req.url === "/index.html") {
          req.url = "/local.html";
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [vue(), createLocalDevEntryPlugin()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@cad": fileURLToPath(new URL("./src/cad", import.meta.url)),
    },
  },
  define: {
    __CAD_BUILD_TARGET__: JSON.stringify("local"),
  },
  base: "./",
  server: {
    proxy: createApiProxy(),
  },
  preview: {
    proxy: createApiProxy(),
  },
  optimizeDeps: {
    exclude: ["webcanvas.js"],
  },
  build: {
    target: "esnext",
    outDir: "dist",
    rollupOptions: {
      input: fileURLToPath(new URL("./local.html", import.meta.url)),
      output: {
        assetFileNames: "assets/[name]-[hash][extname]",
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (isDiagramVendorModule(id)) return "vendor-diagrams";
          const n = id.replace(/\\/g, "/");
          if (n.includes("/vue/")) return "vendor-vue";
          return "vendor-libs";
        },
      },
    },
  },
});
