import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const FRAMES_DIR = "Rotate_picture_and_zoom_in_ae6faa14-png-frames";

function framesStaticPlugin(): Plugin {
  const srcDir = path.resolve(__dirname, FRAMES_DIR);

  const serveFrames = (
    middlewares: {
      use: (
        route: string,
        handler: (
          req: { url?: string },
          res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (b?: Buffer) => void },
          next: () => void,
        ) => void,
      ) => void;
    },
  ) => {
    middlewares.use(`/${FRAMES_DIR}`, (req, res, next) => {
      const cleanUrl = (req.url || "/").split("?")[0];
      const filePath = path.join(srcDir, cleanUrl);
      if (filePath.startsWith(srcDir) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        res.setHeader("Content-Type", "image/png");
        res.setHeader("Cache-Control", "public, max-age=3600");
        res.end(fs.readFileSync(filePath));
        return;
      }
      next();
    });
  };

  return {
    name: "frames-static-plugin",
    configureServer(server) {
      serveFrames(server.middlewares);
    },
    configurePreviewServer(server) {
      serveFrames(server.middlewares);
    },
    closeBundle() {
      const outDir = path.resolve(__dirname, "dist", FRAMES_DIR);
      if (fs.existsSync(srcDir)) {
        fs.mkdirSync(outDir, { recursive: true });
        for (const entry of fs.readdirSync(srcDir)) {
          if (entry.endsWith(".png")) {
            fs.copyFileSync(path.join(srcDir, entry), path.join(outDir, entry));
          }
        }
      }
    },
  };
}

function neuformSourcesFallbackPlugin(): Plugin {
  const prefix = "\0neuform-empty:";
  return {
    name: "neuform-sources-fallback",
    enforce: "pre",
    resolveId(source, importer) {
      if (
        importer &&
        importer.replace(/\\/g, "/").includes("/src/shaders/neuform-isolated/") &&
        source.startsWith("./sources/") &&
        source.endsWith(".html?raw")
      ) {
        const clean = source.replace(/\?raw$/, "");
        const resolved = path.resolve(path.dirname(importer), clean);
        if (!fs.existsSync(resolved)) {
          return `${prefix}${source}`;
        }
      }
      return null;
    },
    load(id) {
      if (id.startsWith(prefix)) {
        return 'export default "";';
      }
      return null;
    },
  };
}

export default defineConfig({
  plugins: [neuformSourcesFallbackPlugin(), react(), framesStaticPlugin()],
  resolve: {
    alias: {
      "@designcodeio/threeui/style.css": path.resolve(__dirname, "src/shaders/threeui.css"),
      "@designcodeio/threeui": path.resolve(__dirname, "src/shaders/index.ts"),
    },
  },
});
