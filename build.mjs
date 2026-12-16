// Maakt app.js en zet een versienummer, zodat telefoons zien dat er een nieuwe versie is.
import { build } from "esbuild"; import { writeFileSync } from "fs";
const v = String(Date.now());
await build({ entryPoints: ["src/main.js"], bundle: true, minify: true, target: "es2021", outfile: "app.js", define: { VERSIE: JSON.stringify(v) } });
writeFileSync("versie.txt", v);
