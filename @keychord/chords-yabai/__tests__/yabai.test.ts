import { join } from "node:path";
import { expect, test } from "bun:test";
import { chordPattern, type ChordPlaceholders } from "@keychord/chordtest/patterns";
import buildYabaiHandler, { FOCUS, FOLLOW, MOVE, parseSpace } from "../src/js/yabai";

type Binding = { name?: string; "@input:yabai"?: string[] };
type ChordsFile = { placeholders: ChordPlaceholders; chords: Record<string, Binding> };

const root = join(import.meta.dir, "..");
const definition = Bun.TOML.parse(
  await Bun.file(join(root, "chords/macos.toml")).text(),
) as ChordsFile;

/** A fake `yabai -m` that answers space queries with this index and records every call. */
function fakeCli(index = 4) {
  const calls: string[][] = [];
  const cli = async (args: string[]) => {
    calls.push(args);
    return args[0] === "query" ? JSON.stringify({ index }) : "";
  };
  return { calls, yabai: buildYabaiHandler(cli) };
}

/** The arguments Chord passes the handler for this typed input, with `$1` filled in. */
function inputFor(typed: string): string[] {
  for (const [raw, binding] of Object.entries(definition.chords)) {
    if (raw.startsWith("?") || !binding["@input:yabai"]) continue;
    const match = chordPattern(raw, definition.placeholders).exec(typed);
    if (match)
      return binding["@input:yabai"].map((arg) => arg.replace(/\$(\d)/g, (_, n) => match[+n]!));
  }
  throw new Error(`No chord matches ${typed}`);
}

test("every chord and hint starts with the <> prefix, which defaults to ;y", () => {
  expect(definition.placeholders).toEqual({ "<>": { name: "yabai prefix", default: "y" } });
  const unprefixed = Object.keys(definition.chords).filter(
    (input) => !input.replace(/^\?/, "").startsWith("<>"),
  );
  expect(unprefixed).toEqual([]);
});

test("every chord sends a known action and a valid space to the handler", () => {
  for (const [raw, binding] of Object.entries(definition.chords)) {
    if (raw.startsWith("?")) continue;
    const [action, space, ...rest] = binding["@input:yabai"]!;
    expect({ raw, action, rest }).toEqual({
      raw,
      action: expect.stringMatching(/^(FOCUS|MOVE|FOLLOW)$/),
      rest: [],
    });
    if (space !== "$1") expect(parseSpace(space!)).toBe(space!);
  }
});

test("typed numbers reach the handler as the space number", () => {
  expect(inputFor(";ys3")).toEqual([FOCUS, "3"]);
  expect(inputFor(";ym7")).toEqual([MOVE, "7"]);
  expect(inputFor(";ymf1")).toEqual([FOLLOW, "1"]);
  expect(inputFor(";ys12")).toEqual([FOCUS, "12"]);
  expect(inputFor(";ys]")).toEqual([FOCUS, "next"]);
  expect(() => inputFor(";ysx")).toThrow("No chord matches");
});

test("FOCUS focuses the space", async () => {
  const { calls, yabai } = fakeCli();
  await yabai(FOCUS, "3");
  await yabai(FOCUS, "recent");
  expect(calls).toEqual([
    ["space", "--focus", "3"],
    ["space", "--focus", "recent"],
  ]);
});

test("MOVE sends the focused window to the space without focusing it", async () => {
  const { calls, yabai } = fakeCli();
  await yabai(MOVE, "2");
  expect(calls).toEqual([["window", "--space", "2"]]);
});

test("FOLLOW moves the window, then focuses the same space", async () => {
  const { calls, yabai } = fakeCli();
  await yabai(FOLLOW, "5");
  expect(calls).toEqual([
    ["window", "--space", "5"],
    ["space", "--focus", "5"],
  ]);
});

test("FOLLOW resolves next and prev before moving, so focus lands where the window went", async () => {
  const { calls, yabai } = fakeCli(4);
  await yabai(FOLLOW, "next");
  expect(calls).toEqual([
    ["query", "--spaces", "--space", "next"],
    ["window", "--space", "4"],
    ["space", "--focus", "4"],
  ]);
});

test("invalid actions and spaces reject without running yabai", async () => {
  const { calls, yabai } = fakeCli();
  const unknown = await yabai("RESIZE", "1").then(undefined, (error) => error);
  const zero = await yabai(FOCUS, "0").then(undefined, (error) => error);
  const injected = await yabai(MOVE, "1; rm -rf ~").then(undefined, (error) => error);
  expect(unknown).toBeInstanceOf(Error);
  expect(zero).toBeInstanceOf(TypeError);
  expect(injected).toBeInstanceOf(TypeError);
  expect(calls).toEqual([]);
});
