import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export function readNotices() {
  const raw = execFileSync("cargo", ["metadata", "--locked", "--format-version", "1"], {
    cwd: "plugin",
    encoding: "utf8",
  });
  const { packages, resolve: graph } = JSON.parse(raw);
  const notices = [];

  for (const pkg of packages) {
    if (pkg.id === graph.root) continue;
    if (!pkg.license?.includes("MIT"))
      throw new Error(`Review ${pkg.name}'s license before distributing it.`);

    const folder = dirname(pkg.manifest_path);
    const root = pkg.name === "figcraft-plugin-sdk" ? resolve(folder, "../..") : folder;
    const licenses = ["LICENSE-MIT"];
    if (pkg.license.includes("Unicode-3.0")) licenses.push("LICENSE-UNICODE");

    notices.push(`${pkg.name} ${pkg.version}`);
    for (const file of licenses) notices.push(readFileSync(join(root, file), "utf8").trim());
  }

  return notices.join("\n\n") + "\n";
}
