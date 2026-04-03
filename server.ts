import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import path from "path";
import { initializeApp, getApps, getApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import vm from "vm";

dotenv.config();

import { createRequire } from "module";
const require = createRequire(import.meta.url);
const firebaseConfig = require("./firebase-applet-config.json");

const firebaseAdminApp = getApps().length === 0 
  ? initializeApp({ projectId: firebaseConfig.projectId })
  : getApp();

const db = getFirestore(firebaseAdminApp, firebaseConfig.firestoreDatabaseId);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// API: Server-side Sandbox (Docker-ready - currently using VM for isolation)
app.post("/api/sandbox", async (req, res) => {
  const { code, context = {} } = req.body;
  const logs: string[] = [];
  
  const sandboxContext = {
    console: {
      log: (...args: any[]) => logs.push(args.map(a => String(a)).join(' ')),
      error: (...args: any[]) => logs.push(`[ERR] ${args.map(a => String(a)).join(' ')}`),
    },
    ...context,
  };

  try {
    const script = new vm.Script(code);
    const vmContext = vm.createContext(sandboxContext);
    const result = script.runInContext(vmContext, { timeout: 5000 }); // 5s timeout
    
    res.json({
      success: true,
      logs,
      result: typeof result === 'object' ? JSON.stringify(result, null, 2) : String(result),
    });
  } catch (error: any) {
    res.json({
      success: false,
      logs,
      error: error.message,
    });
  }
});

// API: Firestore Proxy (for secure admin operations if needed)
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", firebase: !!db });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`OmniOpt AI Server running on http://localhost:${PORT}`);
  });
}

startServer();
