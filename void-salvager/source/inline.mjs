import fs from "node:fs";
const read = (f) => fs.readFileSync("dist/" + f, "utf8");
const page = read("index.html")
  .replace(
    "<head>",
    () => "<head><!--\n" + fs.readFileSync("THREE-LICENSE.txt", "utf8") + "-->",
  )
  .replace(
    /<script[^>]+src="\/([^"]+)"[^>]*><\/script>/,
    (_, f) =>
      '<script type="module">' +
      read(f).replaceAll("</script", "<\\/script") +
      "</script>",
  )
  .replace(
    /<link[^>]+href="\/([^"]+.css)"[^>]*>/,
    (_, f) => "<style>" + read(f) + "</style>",
  );
fs.writeFileSync("docs/index.html", page);
fs.writeFileSync("Void-Salvager.html", page);
