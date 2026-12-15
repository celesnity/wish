import fs from "fs"; import path from "path";
const root = process.argv[2];
const walk = d => fs.readdirSync(d,{withFileTypes:true}).flatMap(e => e.isDirectory()? walk(path.join(d,e.name)) : [path.join(d,e.name)]);
for (const f of walk(root).filter(f=>f.endsWith(".js"))) {
  let s = fs.readFileSync(f,"utf8");
  s = s.replace(/(from\s*|import\s*\(?\s*)"(@\/|\.\.?\/)([^"]+)"/g, (m, pre, head, rest) => {
    let target = head === "@/" ? path.join(root, rest) : path.join(path.dirname(f), head + rest);
    let rel = path.relative(path.dirname(f), target); if (!rel.startsWith(".")) rel = "./" + rel;
    return `${pre}"${rel}.js"`;
  });
  s = s.replace(/^"use client";\n/, "");
  fs.writeFileSync(f, s);
}
