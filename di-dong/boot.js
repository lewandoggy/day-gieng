// What the phone adds around the game: a save that iOS will not clear away, iCloud, buzzes, one reminder, the Back button.
import { registerPlugin, Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { LocalNotifications } from "@capacitor/local-notifications";
import { App } from "@capacitor/app";
import { KeepAwake } from "@capacitor-community/keep-awake";

const KEY = "daygieng1", OPT = "daygieng1app", FULL = 10 * 3600e3, ios = Capacitor.getPlatform() === "ios", Kho = registerPlugin("KhoMay");
const parse = (t) => { try { const o = JSON.parse(t); return o && typeof o === "object" && o.lv >= 1 ? o : null; } catch { return null; } };
const newer = (a, b) => (+a.gen || 0) > (+b.gen || 0) || ((+a.gen || 0) === (+b.gen || 0) && +a.play > +b.play);
const quiet = (p) => Promise.resolve(p).catch(() => {});
const local = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

/** The web view's own storage may be cleared by the system when space runs short, so the app's storage has the last word. */
async function restore() {
  const kept = await Promise.race([Preferences.get({ key: KEY }).then((r) => r.value).catch(() => null), new Promise((r) => setTimeout(r, 2500, null))]);
  const a = parse(kept), b = parse(local(KEY)); if (a && (!b || newer(a, b))) try { localStorage.setItem(KEY, kept); } catch { /* plays on, saved in the app's storage */ }
}
const load = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.body.append(s); });

function wire(A) {
  const opt = { rung: true, nhac: false, ...(() => { try { return JSON.parse(local(OPT)) ?? {}; } catch { return {}; } })() }, keep = () => { try { localStorage.setItem(OPT, JSON.stringify(opt)); } catch { /* asked again next time */ } };
  // ---- the save, twice
  const save = A.save; let at = 0, gen = A.game.s.gen;
  A.save = (all) => { save(); const s = A.game.s, now = Date.now(); if (all !== true && now - at < 20000 && !document.hidden && s.gen === gen) return; at = now; gen = s.gen; return quiet(Preferences.set({ key: KEY, value: JSON.stringify(s) })); };
  let icloud = false;
  if (ios) {
    const born = Date.now(); let heard = false; const read = async () => { const r = await Kho.get(); icloud = !!r.co; try { return JSON.parse(r.value); } catch { return null; } };
    A.cloud = { ready: false, busy: false, at: 0, doc: {
      // right after installing, an empty store may only mean that iCloud has not answered yet: hold back from writing over it
      get: async () => { const d = await read(); return { exists: !!d, data: () => d, metadata: { fromCache: !d && icloud && !heard && Date.now() - born < 90000 } }; },
      set: async (d) => { const o = await read(); if (o && newer(o, d)) { setTimeout(() => A.pull(), 0); return; } await Kho.set({ value: JSON.stringify(d) }); },
    } };
    quiet(Kho.addListener("doi", () => { heard = true; A.pull(); })); A.pull();
  }
  A.cloudText = () => (A.local === false ? "Máy hết chỗ lưu. Hãy lấy mã lưu cất đi." : icloud ? "Tiến độ lưu trong máy và trong iCloud. Đổi máy, đăng nhập cùng tài khoản Apple là còn." : ios ? "Tiến độ lưu trong máy. Bật iCloud thì đổi máy vẫn còn." : "Tiến độ lưu trong máy. Máy nào bật sao lưu của Google thì cài lại vẫn còn.");
  // ---- buzzes
  let last = 0; const buzz = (f, gap = 350) => { const n = performance.now(); if (!opt.rung || document.hidden || n - last < gap) return; last = n; quiet(f()); }, hit = (style) => () => Haptics.impact({ style }), tell = (type) => () => Haptics.notification({ type });
  A.feel = (e) => { switch (e.type) {
    case "boss": case "ult": return e.dodged ? buzz(hit(ImpactStyle.Light)) : buzz(hit(ImpactStyle.Heavy), 0); case "fall": return buzz(tell(NotificationType.Error), 0); case "clear": case "firstboss": return buzz(tell(NotificationType.Success), 0);
    case "level": return buzz(hit(ImpactStyle.Medium)); case "kill": return e.boss ? buzz(tell(NotificationType.Success), 0) : undefined; case "skill": return e.show ? undefined : buzz(hit(ImpactStyle.Light), 900); } };
  addEventListener("click", (e) => { if (e.target.closest?.(".buy,.bt,#tabs button,.slot")) buzz(hit(ImpactStyle.Light), 60); }, true);
  // ---- one reminder, only when asked for: the store he fills while the player is away is full after ten hours
  const drop = () => quiet(LocalNotifications.cancel({ notifications: [{ id: 1 }] })), plan = () => { if (opt.nhac && A.game.s.met) quiet(LocalNotifications.schedule({ notifications: [{ id: 1, title: "Kho dưới giếng đầy rồi", body: "Thợ săn cày đủ 10 giờ. Xuống lấy đồ đi.", schedule: { at: new Date(Date.now() + FULL), allowWhileIdle: true } }] })); };
  document.addEventListener("visibilitychange", () => (document.hidden ? plan() : drop())); drop();
  const row = (k, n, d) => `<button class="tog" data-a="ext|${k}" role="switch" aria-checked="${opt[k]}"><span><b>${n}</b>${d ? `<small>${d}</small>` : ""}</span><i></i></button>`;
  A.extra = () => row("rung", "Rung") + row("nhac", "Nhắc khi kho đầy", "Mỗi lần nghỉ nhắc một lần, sau 10 giờ");
  A.ext = async (k) => { if (k === "nhac" && !opt.nhac) { const r = await LocalNotifications.requestPermissions().catch(() => null); if (r?.display !== "granted") return A.ui.toast("Máy đang chặn thông báo. Vào cài đặt của máy cho phép Đáy Giếng."); } opt[k] = !opt[k]; keep(); if (A.ui.box === "set") A.ui.redo(); };
  // ---- Back, and a screen that stays on while he fights
  App.addListener("backButton", () => { if (A.ui.box) A.ui.close(); else if (A.ui.tab) A.ui.show(null); else App.minimizeApp(); });
  document.getElementById("go").addEventListener("click", () => quiet(KeepAwake.keepAwake()));
}
// Android hands over the size of the camera cut-out under its own names
if (!ios) for (const [k, n] of [["--st", "top"], ["--sb", "bottom"], ["--sl", "left"], ["--sr", "right"]]) document.documentElement.style.setProperty(k, `var(--safe-area-inset-${n}, env(safe-area-inset-${n}, 0px))`);
(async () => { await restore(); await load("game.js"); wire(window.__g); window.__thu?.(window.__g, { Preferences, LocalNotifications }); })();
