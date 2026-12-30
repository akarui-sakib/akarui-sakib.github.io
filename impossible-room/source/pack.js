import fs from "node:fs";
const html = fs
  .readFileSync("dist/index.html", "utf8")
  .replace(
    /<script[^>]*src="\/(assets\/[^"]+)"[^>]*><\/script>/,
    (_, f) =>
      '<script type="module">' +
      fs
        .readFileSync("dist/" + f, "utf8")
        .replaceAll("</script", "<\\/script") +
      "</script>",
  );
const licenses = fs
  .readdirSync("assets")
  .filter((f) => f.endsWith(".txt"))
  .map((f) => fs.readFileSync("assets/" + f, "utf8"))
  .join("\n");
fs.writeFileSync(
  "dist/Impossible-Room.html",
  html + "<!--" + licenses.replaceAll("--", "- -") + "-->",
);
