# @keychord/chords-yabai

Global `;y` chords for the [yabai](https://github.com/asmvik/yabai) window manager on macOS.
Type the space number after the chord, then press Return: `;ys3` focuses space 3, `;ym3` sends
the focused window to space 3, and `;ymf3` sends it there and follows it. Return tells Chord the
number is finished, so any space number works. Chords need `yabai` on
your login shell's `PATH`; the handler also looks in Homebrew's `/opt/homebrew/bin` and
`/usr/local/bin`.

Install it by adding the `KeyChord/chords` monorepo under Settings → Chords → Chord Monorepos
and ticking `@keychord/chords-yabai`.

Every chord starts with the same prefix, `;y` by default. To use another key, set
**yabai prefix** under Settings → Chords → Placeholders; the table below uses `;y`.

| Chords               | `yabai -m` command                                                   |
| -------------------- | -------------------------------------------------------------------- |
| `;ys<N>`             | `space --focus <N>`                                                  |
| `;ys]` `;ys[` `;ysk` | `space --focus next` / `prev` / `recent` (the previously used space) |
| `;ym<N>`             | `window --space <N>`                                                 |
| `;ym]` `;ym[`        | `window --space next` / `prev`                                       |
| `;ymf<N>`            | `window --space <N>`, then `space --focus <N>`                       |
| `;ymf]` `;ymf[`      | the same for the next / previous space                               |

Space digits are yabai's 1-based mission-control indexes, the numbers in
`yabai -m query --spaces`. The chord key captures the number with a regex, `'<>s(\d+)'`, and
passes it to the [handler](./src/js/yabai.ts) as `$1`, which checks it before running yabai.

Focusing a space with `space --focus` needs yabai's scripting addition, which requires System
Integrity Protection to be partially disabled and `sudo yabai --load-sa`. Without it, the
chords report yabai's error instead of switching spaces.

Chord fills `$1` into handler arguments such as `'@input:yabai' = ['FOCUS', '$1']`, but not into
`shell` commands, which is why the space chords use a handler. A package with a handler needs the
built `js/` folder, including `js/package.json.js`; run `vp pack` after editing `chords/`.
