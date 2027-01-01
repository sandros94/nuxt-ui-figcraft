import { execFileSync } from "node:child_process";
import { copyFileSync, constants, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const defaultCli =
  process.platform === "win32" ? "C:/Program Files/FigCraft/figcraft-cli.exe" : "figcraft-cli";

export function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

/** Run one FigCraft transaction. Never replace an existing design. */
export function runFigCraft(steps, { input, output, validate }) {
  const cli = process.env.FIGCRAFT_CLI || defaultCli;
  const folder = mkdtempSync(join(tmpdir(), "nuxt-ui-"));
  const script = join(folder, "commands.json");
  const draft = join(folder, "review.figcraft");

  try {
    writeFileSync(script, JSON.stringify(steps));
    const args = ["run", script];
    if (input) args.push("--in", input);
    if (output) args.push("--out", draft);

    const stdout = execFileSync(cli, args, {
      encoding: "utf8",
      maxBuffer: 32 * 1024 * 1024,
      stdio: ["ignore", "pipe", "inherit"],
    });
    const results = stdout
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line).result);

    validate?.(results);
    if (output) copyFileSync(draft, output, constants.COPYFILE_EXCL);

    return results;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
