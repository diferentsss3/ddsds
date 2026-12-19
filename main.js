const { app, BrowserWindow, globalShortcut, screen, ipcMain } = require("electron");
const fs = require("fs");
const path = require("path");

const DEFAULTS = { hotkeys: ["Insert", "F7"], width: 440, opacity: 0.96, margin: 12 };
let cfg = Object.assign({}, DEFAULTS);
function loadCfg() {
  // Настройки лежат в %APPDATA%\\rmrp-gibdd-overlay\\config.json, чтобы их можно было менять после установки
  const p = path.join(app.getPath("userData"), "config.json");
  try {
    const user = JSON.parse(fs.readFileSync(p, "utf8"));
    Object.assign(cfg, user);
    // старый конфиг с одной клавишей "hotkey": оставляем её и добавляем запасную
    if (user.hotkey && !user.hotkeys) cfg.hotkeys = [user.hotkey, "F7"];
    if (typeof cfg.hotkeys === "string") cfg.hotkeys = [cfg.hotkeys];
  }
  catch (e) { try { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(DEFAULTS, null, 2)); } catch (e2) {} }
}

if (!app.requestSingleInstanceLock()) app.quit();

let win;
function create() {
  const wa = screen.getPrimaryDisplay().workArea;
  const h = Math.min(wa.height - cfg.margin * 2, 900);
  win = new BrowserWindow({
    width: cfg.width, height: h,
    x: wa.x + wa.width - cfg.width - cfg.margin, y: wa.y + cfg.margin,
    frame: false, transparent: true, resizable: false, skipTaskbar: true,
    alwaysOnTop: true, show: false, hasShadow: false,
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  win.setAlwaysOnTop(true, "screen-saver");
  win.setOpacity(cfg.opacity);
  win.loadFile("index.html");
}
function toggle() {
  if (!win) return;
  if (win.isVisible()) win.hide();
  else { win.setAlwaysOnTop(true, "screen-saver"); win.showInactive(); }
}
ipcMain.on("cfg", (e) => { e.returnValue = Object.assign({}, cfg, { version: app.getVersion() }); });
ipcMain.on("hide", () => win && win.hide());
ipcMain.on("quit", () => app.quit());

app.whenReady().then(() => {
  loadCfg();
  create();
  cfg.hotkeys.forEach((k) => {
    try { if (!globalShortcut.register(k, toggle)) console.log("Не удалось занять клавишу " + k); }
    catch (e) { console.log("Неверная клавиша: " + k); }
  });
});
app.on("will-quit", () => globalShortcut.unregisterAll());
app.on("window-all-closed", () => app.quit());
