# C# patterns (Godot 4.x)

Loaded for: `.cs` Godot scripts, `partial` classes, `[Export]` /
`[Signal]`, failed builds, GDScript↔C# interop, porting GDScript
patterns to C#.

Version gate: detect from `project.godot` → `config/features`,
then read `.csproj` (`Godot.NET.Sdk/x.y.z` = engine SDK;
`TargetFramework` = .NET) and `global.json`. Preserve the
project's toolchain; never assume 4.8. ⚠ 4.8: `net10.0` (.NET 10
SDK, VS 2026+); 4.4–4.7: `net8.0` (4.7 Android-only `net9.0`).
3.x/mono-legacy: out of scope.

## Core patterns

### 1. Node script: lifecycle, `[Export]`, `GetNode<T>`

```csharp
using Godot;
public partial class Player : CharacterBody2D
{
    [Export] public float Speed { get; set; } = 200.0f;
    [Export] public float JumpVelocity { get; set; } = -400.0f;
    private AnimatedSprite2D _sprite;
    public override void _Ready() =>
        _sprite = GetNode<AnimatedSprite2D>("AnimatedSprite2D");

    public override void _PhysicsProcess(double delta)
    {
        Vector2 v = Velocity; // struct copy: edit, assign back
        if (!IsOnFloor())
            v += GetGravity() * (float)delta;
        if (Input.IsActionJustPressed("jump") && IsOnFloor())
            v.Y = JumpVelocity;
        float dir = Input.GetAxis("move_left", "move_right");
        v.X = dir != 0 ? dir * Speed
            : Mathf.MoveToward(v.X, 0, Speed);
        Velocity = v;
        MoveAndSlide();
    }
}
```

Why: `partial` (mandatory, GD0001) + class name = file name lets
generators wire `[Export]`/`[Signal]`; PascalCase, `double delta`.

### 2. Signals as C# events (pair subscribe/unsubscribe)

```csharp
public partial class Health : Node
{
    [Signal] public delegate void HealthChangedEventHandler(
        int current, int max);
    private int _hp = 100;
    public override void _EnterTree() => HealthChanged += OnHealthChanged;
    public override void _ExitTree() => HealthChanged -= OnHealthChanged;
    public void TakeDamage(int amount)
    {
        _hp = Mathf.Max(_hp - amount, 0);
        EmitSignal(SignalName.HealthChanged, _hp, 100);
    }

    private void OnHealthChanged(int current, int max) =>
        GD.Print($"HP {current}/{max}");
}
```

Why: `[Signal] XxxEventHandler` generates `Xxx` + `SignalName.Xxx`.
Pair `_EnterTree`/`_ExitTree` (pooled nodes re-enter w/o `_Ready`).

### 3. Instancing a scene

```csharp
public partial class Spawner : Node2D
{
    private static readonly PackedScene Spark =
        GD.Load<PackedScene>("res://spark.tscn"); // exact case!

    public void Spawn(Vector2 at)
    {
        var spark = Spark.Instantiate<Node2D>();
        spark.Position = ToLocal(at); // pre-AddChild: _Ready sees it
        AddChild(spark);
    }
}
```

Why: configure before `AddChild()`. `res://` is case-sensitive:
wrong case passes Windows, breaks Linux/PCK.

### 4. GDScript interop (names are NOT translated)

```csharp
Node gd = GetNode("Enemy");            // node with a .gd script
gd.Call("take_damage", 10);            // snake_case, runtime-checked
int score = gd.Get("score").AsInt32();
gd.Connect("died", Callable.From(OnDied));
// string calls: CallDeferred(MethodName.AddChild, x) — never "AddChild"
```

Reverse: GDScript calls C# publics by C# names (`node.TakeDamage(10)`).

### 5. Exports, collections, async, resources

```csharp
[Export(PropertyHint.Range, "0,100,1")] public int Percent;
[Export] public Godot.Collections.Array<PackedScene> Waves = new();
public async void OpenChest()
{
    var anim = GetNode<AnimationPlayer>("AnimationPlayer");
    anim.Play("open");
    await ToSignal(anim, AnimationPlayer.SignalName.AnimationFinished);
    SpawnLoot();
}
[GlobalClass] // C# analog of GDScript class_name
public partial class ItemResource : Resource
{
    [Export] public string DisplayName { get; set; } = "Item";
}
```

Why: `Godot.Collections.*` exportable/engine-passable;
`System.Collections.Generic.*` C#-only (convert via constructor).
`ToSignal(o, …)` = GDScript `await o.x`. Also `[ExportGroup(…)]`,
`[ExportSubgroup(…)]`, `[ExportCategory(…)]`, `Duplicate(true)`.

## Gotchas

- **`Cannot instantiate C# script…class could not be found`** →
  class ≠ file name (case-sensitive) or stale build. → Match; rebuild.
- **`[Export]` missing / generated errors** → not `partial`, or
  Inspector shows last build. → `partial`; clean build first.
- **`error GD0201: delegate … must end with 'EventHandler'`** →
  rename `XxxEventHandler`; signal is `Xxx`.
- **`CallDeferred("AddChild", …)` does nothing** → string calls
  use snake_case. → `MethodName.AddChild` / `"add_child"`.
- **Override never runs** → `_process`/`float delta`. → PascalCase/`double`.
- **`ObjectDisposedException` in handler** → receiver freed,
  `[Signal]`/lambda not auto-disconnected. → `-=` in `_ExitTree()`.
- **`Velocity.X = …` won't compile** → structs. → Copy, edit,
  assign back (Pattern 1).
- **Cross-language call no-ops** → untranslated name/arity; bad
  `Call()` logs `ERROR: Invalid call …` debug-only. → Assert effect.
- **`Console.WriteLine` missing** → not routed. → `GD.Print` /
  `GD.PrintErr` / `GD.PushError`.
- ⚠ **Web export fails** → no C# web export in Godot 4.x.
  Android/iOS experimental since 4.2 (iOS: macOS).
- ⚠ **Android breaks after 4.8 upgrade** → stale conditional
  `TargetFramework` (`net9.0`) overrides generated `net10.0`.
  → Audit `.csproj` conditionals; don't hand-edit the framework.
- **`res://` writes fail exported** → read-only PCK. → Runtime
  saves to `user://` (`GD.Load` reads are fine). Moved `.cs`?
  ⚠ 4.4+ move its `.uid` sidecar too; re-run `--import`.
- **`hostfxr` hang** → `dotnet` off `PATH`/`DOTNET_ROOT` wrong.
  → `dotnet --list-sdks` from project dir (sees `global.json`).

## Verification

Godot never compiles C#: a run executes the last build. Fresh
clone: import, build, smoke-run (needs .NET editor binary):

```bash
godot --headless --path . --import
dotnet build Game.csproj            # from the project folder
godot --headless --path . --quit-after 300 \
    --scene res://level.tscn > run.log 2>&1
echo "exit=$?"
grep -nE "SCRIPT ERROR|^ERROR:" run.log
```

⚠ `--check-only` proves nothing here: it doesn't build C#, and
fails GDScript naming an autoload. Gate = `dotnet build` + run.

**Pass:** build 0/errors none; ready marker; exit 0; grep empty.
Keep `bin/`, `obj/`, `.godot/` untracked — never commit them,
`export_credentials.cfg`, `godot.gdkey`, keystores.

Exit-code doctrine: Godot's exit code reflects only the runner's
`quit()` call. A C# exception logs `ERROR:` and keeps running
(exit 0) — grep `SCRIPT ERROR|^ERROR:` and fail on hits.

## Boundaries

C# config (`<Nullable>`, namespaces), style gates:
`scripting-and-input.md`. Scene/autoload inventory, sidecars:
`structure-scenes-autoloads.md`. Ladders: `gates-and-antipatterns.md`.
Tests: `testing.md`. Export/CI/secrets: `export-ci-security.md`.
