// The build machine's self-test. First start: play, save. Second start: throw the web storage away and see the progress come back.
{
  const say = (t) => console.log("THU " + t), want = +localStorage.getItem("thu") || 0; if (want) localStorage.clear(); addEventListener("error", (e) => say("LOI " + e.message)); addEventListener("unhandledrejection", (e) => say("LOI " + (e.reason?.message ?? e.reason)));
  window.__thu = async (A, P) => {
    const W = (t) => new Promise((r) => setTimeout(r, t)), s = () => A.game.s; say(`mo choi=${s().play.toFixed(1)} can=${want}`); if (want) say(s().play >= want - 1 ? "GIU-TIEN-DO ok" : "GIU-TIEN-DO HONG");
    await W(6000); document.getElementById("go").click(); await W(9000); say(`dang choi=${A.playing} giet=${A.game.kills} ve=${!!A.stage.lens} san=${getComputedStyle(document.documentElement).getPropertyValue("--st")}`); await A.save(true); await W(500);
    const kept = JSON.parse((await P.Preferences.get({ key: "daygieng1" })).value ?? "null"); say(kept?.play > 0 ? "LUU-MAY ok" : "LUU-MAY HONG"); say("may=" + A.cloudState + " chu=" + A.cloudText()); say("quyen-nhac=" + (await P.LocalNotifications.checkPermissions()).display);
    A.feel({ type: "boss" }); A.ui.show("gear", "kiem"); await W(5000); A.ui.show(null); A.ui.open("set"); say(document.querySelectorAll('[data-a^="ext|"]').length === 2 ? "CAI-DAT ok" : "CAI-DAT HONG"); await A.ext("rung"); say(document.querySelector('[data-a="ext|rung"]').ariaChecked === "false" ? "RUNG ok" : "RUNG HONG"); await A.ext("rung");
    await W(4000); A.ui.close(); await A.save(true); localStorage.setItem("thu", String(s().play)); say(`khung=${A.stage.cost?.toFixed(1)}ms XONG`);
  };
}
