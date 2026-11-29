/** Runs `yabai -m` with these arguments and resolves with its stdout. */
export type YabaiCli = (args: string[]) => Promise<string>;

/** Focuses the space. */
export const FOCUS = "FOCUS";
/** Sends the focused window to the space and stays on the current one. */
export const MOVE = "MOVE";
/** Sends the focused window to the space, then focuses that space. */
export const FOLLOW = "FOLLOW";

/** A 1-based mission-control index or one of yabai's relative space selectors. */
export function parseSpace(space: string): string {
  if (typeof space === "string" && /^(?:[1-9]\d*|next|prev|recent)$/.test(space)) return space;
  throw new TypeError(`Expected a space number, next, prev or recent, not ${String(space)}`);
}

const HOMEBREW_PATHS = ["/opt/homebrew/bin/yabai", "/usr/local/bin/yabai"];

/** Looks `yabai` up on the PATH Chord recovers from the login shell, then in Homebrew. */
export function createYabaiCli(timeout = 5_000): YabaiCli {
  return async (args) => {
    let binary = Bun.which("yabai");
    if (!binary) {
      for (const path of HOMEBREW_PATHS) {
        if (await Bun.file(path).exists()) {
          binary = path;
          break;
        }
      }
    }
    if (!binary) throw new Error("Install yabai, with yabai on your login shell's PATH");
    const child = Bun.spawn([binary, "-m", ...args], { stdout: "pipe", stderr: "pipe", timeout });
    const [stdout, stderr, code] = await Promise.all([
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
      child.exited,
    ]);
    if (code !== 0) {
      const detail = [stderr.trim(), stdout.trim()].filter(Boolean).join("; ");
      throw new Error(
        `yabai -m ${args.join(" ")} failed${child.signalCode ? ` (terminated; timeout ${timeout}ms)` : ` (exit ${code})`}${detail ? `: ${detail}` : ""}`,
      );
    }
    return stdout;
  };
}

export default function buildYabaiHandler(cli: YabaiCli = createYabaiCli()) {
  return async function yabai(action: string, space: string): Promise<void> {
    if (action !== FOCUS && action !== MOVE && action !== FOLLOW)
      throw new Error(`Unknown yabai action: ${String(action)}`);
    const target = parseSpace(space);
    if (action === FOCUS) {
      await cli(["space", "--focus", target]);
      return;
    }
    if (action === MOVE) {
      await cli(["window", "--space", target]);
      return;
    }
    // Resolve a relative selector to an index first: after the move, `next` would be
    // relative to the space the window left, which is still focused.
    const index =
      target === "next" || target === "prev"
        ? String(JSON.parse(await cli(["query", "--spaces", "--space", target])).index)
        : target;
    await cli(["window", "--space", index]);
    await cli(["space", "--focus", index]);
  };
}
