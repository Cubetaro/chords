//#region package.json
var name = "@keychord/chords-yabai";
var displayName = "yabai Chords";
var version = "0.0.1";
var description = "Global chords that focus yabai spaces and move windows to them by number.";
var categories = ["Window Management"];
var repository = {
  type: "git",
  url: "https://github.com/KeyChord/chords-yabai",
};
var type = "module";
var scripts = { test: "bun test --isolate" };
var devDependencies = {
  "@keychord/chordtest": "workspace:*",
  "@keychord/config": "catalog:",
  "@keychord/tsconfig": "catalog:",
  "@types/bun": "^1.4.3",
};
var packageManager = "pnpm@12.11.2";
var chords = {
  "macos.toml": {
    name: "yabai",
    meta: { chord: ">=0.3.0" },
    on: { yabai: { file: "yabai.js" } },
    placeholders: {
      "<>": {
        name: "yabai prefix",
        default: "y",
      },
    },
    chords: {
      "?<>s": { name: "Space" },
      "?<>s1": { name: "Space: Focus <number>, then Return" },
      "<>s(\\d+)": {
        name: "Space: Focus $1",
        "@input:yabai": ["FOCUS", "$1"],
      },
      "<>s]": {
        name: "Space: Next",
        "@input:yabai": ["FOCUS", "next"],
      },
      "<>s[": {
        name: "Space: Previous",
        "@input:yabai": ["FOCUS", "prev"],
      },
      "<>sk": {
        name: "Space: Back (Last Used)",
        "@input:yabai": ["FOCUS", "recent"],
      },
      "?<>m": { name: "Move Window to Space" },
      "?<>m1": { name: "Move Window: Space <number>, then Return" },
      "<>m(\\d+)": {
        name: "Move Window: Space $1",
        "@input:yabai": ["MOVE", "$1"],
      },
      "<>m]": {
        name: "Move Window: Next Space",
        "@input:yabai": ["MOVE", "next"],
      },
      "<>m[": {
        name: "Move Window: Previous Space",
        "@input:yabai": ["MOVE", "prev"],
      },
      "?<>mf": { name: "Follow Window to Space" },
      "?<>mf1": { name: "Follow Window: Space <number>, then Return" },
      "<>mf(\\d+)": {
        name: "Follow Window: Space $1",
        "@input:yabai": ["FOLLOW", "$1"],
      },
      "<>mf]": {
        name: "Follow Window: Next Space",
        "@input:yabai": ["FOLLOW", "next"],
      },
      "<>mf[": {
        name: "Follow Window: Previous Space",
        "@input:yabai": ["FOLLOW", "prev"],
      },
    },
  },
};
var package_default = {
  name,
  displayName,
  version,
  description,
  categories,
  repository,
  type,
  scripts,
  devDependencies,
  packageManager,
  chords,
};
//#endregion
export {
  categories,
  chords,
  package_default as default,
  description,
  devDependencies,
  displayName,
  name,
  packageManager,
  repository,
  scripts,
  type,
  version,
};
