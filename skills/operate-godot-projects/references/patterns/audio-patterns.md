# Audio patterns (Godot 4.x)

Loaded for: wiring SFX/music/UI audio, fixing silent, cut-off or
wrong-bus sound, and volume sliders, mute, looping or beat sync.

Version gate: detect from `project.godot` `config/features` and
preserve the project's version (4.3–4.8 in scope; never assume 4.8;
Godot 3.x out of scope). ⚠ `volume_linear` /
`AudioServer.set_bus_volume_linear()` exist since 4.4; ⚠ web Sample
playback is the default since 4.3; ⚠ positional `area_mask` defaults
to 0 since 4.7. Re-check every ⚠ claim against the detected version.

## Core patterns

### Read the bus layout first, then route every player

- The layout is the file named by `audio/buses/default_bus_layout`
  (default `res://default_bus_layout.tres`). Bus names in scenes and
  code must match it exactly (case-sensitive).
- `Master` always exists and is the final output; other buses send
  to Master or to another bus. Add buses in the layout/Audio dock,
  or at runtime with `AudioServer.add_bus()` + `set_bus_send()`.
- `AudioStreamPlayer`: music, UI, global SFX.
  `AudioStreamPlayer2D`/`AudioStreamPlayer3D`: distance/panning matter.
  2D without a current `AudioListener2D` is heard from screen centre;
  3D defaults to the current `Camera3D` (override: `AudioListener3D`).
- Loops are an import setting on the stream (`.ogg`/`.mp3`/`.wav`
  import, or `AudioStreamWAV.loop_mode`), never on the player node.

### Volume slider and mute for a bus

Volume helpers are ⚠ 4.4+; below that use
`set_bus_volume_db(i, linear_to_db(v))` with the same mute-at-zero
guard — never feed 0.0 to `linear_to_db()`.

```gdscript
func set_bus_volume(bus_name: StringName, v: float) -> void:
    var bus := AudioServer.get_bus_index(bus_name)
    if bus == -1:
        push_error("No audio bus named %s" % bus_name)
        return
    AudioServer.set_bus_mute(bus, v <= 0.0)  # mute at 0, not -inf dB
    if v > 0.0:
        AudioServer.set_bus_volume_linear(bus, v)  # ⚠ 4.4+
```

### One-shot SFX that may overlap

```gdscript
@onready var sfx: AudioStreamPlayer = $Sfx  # stream set in scene

func _ready() -> void:
    sfx.max_polyphony = 4  # default 1: a retrigger cuts the last play

func play_hit() -> void:
    sfx.pitch_scale = randf_range(0.95, 1.05)
    sfx.play()
```

Many variants: use one `AudioStreamRandomizer` as the stream instead
of picking streams in code. One player playing many simultaneous
streams: `AudioStreamPolyphonic` via `get_stream_playback()`.

### Crossfade between two music players

```gdscript
func crossfade_to(stream: AudioStream, secs := 1.5) -> void:
    b.stream = stream
    b.volume_db = -40.0
    b.play()
    var tw := create_tween().set_parallel(true)
    tw.tween_property(a, "volume_db", -40.0, secs)
    tw.tween_property(b, "volume_db", 0.0, secs)
    tw.chain().tween_callback(a.stop)  # bound to the old player now
    var old := a
    a = b
    b = old
```

### Song time for beat sync

`get_playback_position()` updates once per audio mix chunk; add the
time since the last mix and subtract output latency:

```gdscript
func song_time() -> float:
    return music.get_playback_position() \
        + AudioServer.get_time_since_last_mix() \
        - AudioServer.get_output_latency()

# Beat index: int(song_time() / (60.0 / bpm)); fire when it changes.
```

Bus effects (`AudioEffectReverb`, compressor, EQ, limiter, …) are
resources added to a bus in the editor or via
`AudioServer.add_bus_effect()`. Side-chain ducking: `Music` bus
carries an `AudioEffectCompressor` whose sidechain is the `Voice`
bus. Directed/generated audio: `AudioStreamGenerator` +
`push_frame()`; keep its buffer filled in `_process`.

## Gotchas

- **Sound plays on Master, ignores its bus volume, no error** →
  its `bus` name does not exist in the layout. Godot silently falls
  back to Master; reading `player.bus` back returns `Master`, and
  `AudioServer.get_bus_index(name)` returns `-1`. Passing `-1` to
  later `AudioServer` calls prints an out-of-bounds error. Fix the
  name in the layout/scene (exact, case-sensitive) and run the
  verification below; guard every `get_bus_index()` result.
- **Half volume is still loud** → `volume_db = 0.5` is +0.5 dB, not
  half. Volume properties are in decibels; use `volume_linear`
  (⚠ 4.4+) or `linear_to_db()`.
- **NaN/stuck volume after a fade to silence** → `linear_to_db(0.0)`
  is `-inf`, and `set_bus_volume_linear(bus, 0.0)` stores `-inf`
  too. Mute at zero instead (pattern above).
- **Rapid SFX cut each other off** → `max_polyphony` defaults to 1.
- **Music does not loop** → loop is off on the stream import or
  `loop_mode`, not a player setting.
- **3D (or placed 2D) sound is silent** → no current
  `Camera3D`/`AudioListener3D`, no current `AudioListener2D` where
  placement matters, `max_distance` too small, or 3D `unit_size`
  too low for the scene scale.
- ⚠ **4.7+: Area2D/Area3D reverb bus override does nothing** →
  positional players' `area_mask` now defaults to 0. Tick the
  area's layer in the player's `area_mask`.
- ⚠ **Bus effects, reverb, doppler or `AudioStreamGenerator` silent
  only in the web build** → since 4.3 web exports default to Sample
  playback (browser Web Audio), which skips them. Set the player's
  `playback_type` to Stream, or project-wide
  `audio/general/default_playback_type.web`, accepting more latency.
- **Beat-synced visuals drift/jitter** → using raw
  `get_playback_position()` (steps per mix). Use `song_time()`
  above. Headless reports output latency 0: tune latency on the
  real device, not in CI.

## Verification

1. Import first on a fresh checkout (`godot --headless --path .`
   `--import`), or `class_name` resolution fails before audio code
   runs. ⚠ `--check-only` parses a single script without registering
   autoloads, so bus setup done by an autoload is missed and an
   autoload identifier can read as a false parse error; load scripts
   from a runner instead — a parse pass is not a bus pass.
2. Run a minimal bus check as a `SceneTree` script (adapt the names
   to the project; literal `bus = "…"` / `get_bus_index("…")` uses
   in `.tscn`/`.tres`/`.gd` can also be scanned, but computed names
   and runtime-created buses need a runtime check like this):

```gdscript
extends SceneTree

func _initialize() -> void:
    var failed := 0
    for name: StringName in [&"Master", &"SFX", &"Music"]:
        if AudioServer.get_bus_index(name) == -1:
            failed += 1
            push_error("unknown audio bus %s" % name)
    print("Results: %d unknown buses" % failed)
    quit(1 if failed > 0 else 0)
```

Then run headless, redirect both streams to a file, and grep the
file. Exit-code doctrine: the process exit reflects only the
runner's `quit()`; `SCRIPT ERROR`/`push_error` lines do **not**
change it, so the log grep is the real gate.

```bash
godot --headless --path . --import > import.log 2>&1
godot --headless --path . --script res://tests/check_audio_buses.gd \
    > audio.log 2>&1; echo "exit=$?"
grep -nE "SCRIPT ERROR|^ERROR:" audio.log   # no output = pass
```

PowerShell (native stderr handling makes pipe-and-grep unreliable):
redirect to a file first, then `Select-String -Path audio.log
-Pattern 'SCRIPT ERROR|^ERROR:'`.

Pass criterion: exit code 0 **and** `Results: 0 unknown buses`
**and** no `SCRIPT ERROR|^ERROR:` lines. The headless Dummy driver
plays in real time, so `playing`, `get_playback_position()` and
`finished` behave — but playback flags cannot prove mix quality;
check levels on a real run (or capture with `AudioEffectRecord`).

## Boundaries

Gate order, the `SceneTree` runner mechanics and exit-code traps
live in `testing.md` and `gates-and-antipatterns.md`; this file adds
only the audio-specific check. Engine-neutral mixing, ducking and
adaptive-music design are out of scope here. Web export preset
flags are covered in `export-patterns.md` and `export-ci-security.md`.
