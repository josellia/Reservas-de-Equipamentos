import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const source = path.join(root, "node_modules", "bootstrap", "dist");
const destination = path.join(root, "src", "public", "vendor", "bootstrap");

if (!fs.existsSync(source)) {
  console.warn("Bootstrap ainda não está instalado. Execute npm install.");
  process.exit(0);
}

fs.mkdirSync(destination, { recursive: true });
for (const file of ["css/bootstrap.min.css", "js/bootstrap.bundle.min.js"]) {
  const from = path.join(source, file);
  const to = path.join(destination, path.basename(file));
  fs.copyFileSync(from, to);
}
console.log("Bootstrap copiado para os arquivos locais da aplicação.");
