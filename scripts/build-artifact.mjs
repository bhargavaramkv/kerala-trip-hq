// Builds one self-contained HTML file (the Claude artifact) from public/. Usage: node scripts/build-artifact.mjs out.html
import fs from "node:fs";
const P = "public/", rd = f => fs.readFileSync(P + f, "utf8");
const safe = s => s.replace(/<\/(script)/gi, "<\\/$1");
let html = rd("index.html");
let shim = rd("shim.js");
const must = (s, a) => { if (!s.includes(a)) throw new Error("build: pattern missing: " + a.slice(0, 50)); };
const rep = (s, a, b) => { must(s, a); return s.replace(a, () => b); };
shim = rep(shim, 'const who = () => json(store.get("tripWho"));', 'const who = () => json(store.get("tripWho")) || { id: "bhargava", name: "Bhargava" };');
const i0 = shim.indexOf('    try { const r = await fetch("data/state.json'); must(shim, 'await fetch("data/state.json');
const i1 = shim.indexOf("\n", i0);
shim = shim.slice(0, i0) + '    try { base = Object.assign(base, window.__STATE__ || {}); } catch (e) {}' + shim.slice(i1);
shim = rep(shim, "setInterval(loadBase, 60000);", "");
shim = rep(shim, "unsent() {", "unsent() { return 0; }, unsent0() {");
shim = rep(shim, "window.claude = {", "window.tripRT = {");
html = html.split("window.claude").join("window.tripRT"); // never touch the platform's own window.claude
html = rep(html, "routesP=fetch(\"data/routes.json\",{cache:\"no-store\"}).then(r=>r.ok?r.json():null).catch(()=>null)", "routesP=Promise.resolve(window.__ROUTES__||null)");
const inl = f => "<script>" + safe(rd(f)) + "</script>";
const data = "<script>window.__STATE__=" + safe(rd("data/state.json").trim()) + ";window.__ROUTES__=" + safe(rd("data/routes.json").trim()) + ";</script>";
html = rep(html, '<script src="shim.js"></script>', data + "<script>" + safe(shim) + "</script>");
for (const v of ["preact", "hooks", "htm"]) html = rep(html, `<script src="vendor/${v}.umd.js"></script>`, inl(`vendor/${v}.umd.js`));
fs.writeFileSync(process.argv[2] || "artifact.html", html);
console.log("built", (html.length / 1024).toFixed(0) + " KB");
