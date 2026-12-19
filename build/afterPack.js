// Вшивает иконку и данные о версии в RMRP GIBDD Overlay.exe без wine/rcedit
const fs = require("fs");
const path = require("path");
const ResEdit = require("resedit");

exports.default = async function (context) {
  if (context.electronPlatformName !== "win32") return;
  const exePath = path.join(context.appOutDir, context.packager.appInfo.productFilename + ".exe");
  const icoPath = path.join(__dirname, "icon.ico");
  const exe = ResEdit.NtExecutable.from(fs.readFileSync(exePath));
  const res = ResEdit.NtExecutableResource.from(exe);

  const ico = ResEdit.Data.IconFile.from(fs.readFileSync(icoPath));
  const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  const id = groups.length ? groups[0].id : 1;
  const lang = groups.length ? groups[0].lang : 1033;
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, id, lang, ico.icons.map((i) => i.data));

  const vis = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
  if (vis.length) {
    const v = vis[0];
    const ver = context.packager.appInfo.version.split(".").map(Number);
    v.setFileVersion(ver[0] || 1, ver[1] || 0, ver[2] || 0, 0, lang);
    v.setProductVersion(ver[0] || 1, ver[1] || 0, ver[2] || 0, 0, lang);
    v.setStringValues({ lang, codepage: 1200 }, {
      FileDescription: "RMRP GIBDD Overlay",
      ProductName: "RMRP GIBDD Overlay",
      InternalName: "RMRP GIBDD Overlay",
      OriginalFilename: context.packager.appInfo.productFilename + ".exe",
      CompanyName: "akeroks",
      LegalCopyright: "© akeroks"
    });
    v.outputToResourceEntries(res.entries);
  }
  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
};
