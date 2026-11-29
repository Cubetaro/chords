# @keychord/chords-yabai

Global `;y` chords for the [yabai](https://github.com/asmvik/yabai) window manager on macOS.
Type a digit after the chord to pick the space: `;ys3` focuses space 3, `;ym3` sends the
focused window to space 3, and `;yf3` sends it there and follows it. Chords need `yabai` on
your login shell's `PATH`; the handler also looks in Homebrew's `/opt/homebrew/bin` and
`/usr/local/bin`.

Install it by adding the `KeyChord/chords` monorepo under Settings → Chords → Chord Monorepos
and ticking `@keychord/chords-yabai`.

Every chord starts with the same prefix, `;y` by default. To use another key, set
**yabai prefix** under Settings → Chords → Placeholders; the table below uses `;y`.

| Chords               | `yabai -m` command                                                   |
| -------------------- | -------------------------------------------------------------------- |
| `;ys1`–`;ys9`        | `space --focus 1`–`9`                                                |
| `;ys]` `;ys[` `;ysk` | `space --focus next` / `prev` / `recent` (the previously used space) |
| `;ym1`–`;ym9`        | `window --space 1`–`9`                                               |
| `;ym]` `;ym[`        | `window --space next` / `prev`                                       |
| `;yf1`–`;yf9`        | `window --space N`, then `space --focus N`                           |
| `;yf]` `;yf[`        | the same for the next / previous space                               |

Space digits are yabai's 1-based mission-control indexes, the numbers in
`yabai -m query --spaces`. The chord key captures the digit with a regex, `'<>s([1-9])'`, and
passes it to the [handler](./src/js/yabai.ts) as `$1`, which checks it before running yabai.

Focusing a space with `space --focus` needs yabai's scripting addition, which requires System
Integrity Protection to be partially disabled and `sudo yabai --load-sa`. Without it, the
chords report yabai's error instead of switching spaces.
