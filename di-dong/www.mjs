// node www.mjs: takes the finished game page apart for the app. THU=1 adds the small self-test the build machine runs.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from "fs"; import { build } from "esbuild";
const at = (f) => new URL(f, import.meta.url), thu = process.env.THU === "1"; mkdirSync(at("www/"), { recursive: true });
if (existsSync(at("../game/day-gieng.html"))) copyFileSync(at("../game/day-gieng.html"), at("game.html")); // beside the source: take the newest build
let h = readFileSync(at("game.html"), "utf8"); const a = h.lastIndexOf("<script>"), z = h.lastIndexOf("</script>"); if (a < 0 || z < a) throw Error("không thấy phần mã của game");
writeFileSync(at("www/game.js"), h.slice(a + 8, z)); h = h.slice(0, a) + (thu ? '<script src="thu.js"></script>' : "") + '<script src="boot.js"></script>' + h.slice(z + 9);
h = h.replace(/<meta name="claude:search"[^>]*>\r?\n/, ""); if (/https?:\/\/(?!www\.w3\.org)/.test(h)) throw Error("trang còn gọi ra mạng"); writeFileSync(at("www/index.html"), h);
if (thu) copyFileSync(at("thu.js"), at("www/thu.js"));
await build({ entryPoints: [at("boot.js").pathname.replace(/^\/(\w:)/, "$1").replaceAll("%20", " ")], bundle: true, minify: true, charset: "utf8", target: "safari16", format: "iife", outfile: at("www/boot.js").pathname.replace(/^\/(\w:)/, "$1").replaceAll("%20", " ") });
console.log("www/ xong" + (thu ? " (bản tự thử)" : ""));
