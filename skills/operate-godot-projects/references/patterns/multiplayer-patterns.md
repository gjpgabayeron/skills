# Multiplayer patterns (Godot 4.x)

Loaded for: ENet host/join, `@rpc` calls, per-node authority, or
`MultiplayerSpawner`/`MultiplayerSynchronizer` replication/desync.

Version gate: detect from `project.godot` `config/features`, preserve it
(4.3–4.8; never assume 4.8; Godot 3.x out of scope). ⚠ Re-check
deprecations per version — e.g. `SceneReplicationConfig` `property_set_sync`/
`property_set_watch` are deprecated for `property_set_replication_mode()`.

## Core patterns

### Host or join (ENet); server id is always 1

Check the returned `Error`; print every connection signal (the smoke
test below reads those lines).

```gdscript
const PORT := 7000
const MAX_PLAYERS := 8

func host() -> void:
    var peer := ENetMultiplayerPeer.new()
    var err := peer.create_server(PORT, MAX_PLAYERS)
    if err != OK:
        push_error("Cannot host: %s" % error_string(err))
        return
    multiplayer.multiplayer_peer = peer
    multiplayer.peer_connected.connect(
        func(id: int): print("peer_connected ", id))

func join(address := "127.0.0.1") -> void:
    var peer := ENetMultiplayerPeer.new()
    var err := peer.create_client(address, PORT)
    if err != OK:
        push_error("Cannot join: %s" % error_string(err))
        return
    multiplayer.multiplayer_peer = peer
    multiplayer.connected_to_server.connect(
        func(): print("connected_to_server"))

func leave() -> void:
    multiplayer.multiplayer_peer = OfflineMultiplayerPeer.new()
```

### RPCs: clients send intent, the server decides

`@rpc` defaults to `@rpc("authority", "call_remote", "reliable", 0)`.
Call via `method.rpc()` (all) or `method.rpc_id(peer_id, …)` (`1` =
server); `get_remote_sender_id()` says who sent it. Here the node's
authority is the owning client, so the server is **not** its authority
— authority ≠ server.

```gdscript
func _unhandled_input(event: InputEvent) -> void:
    if event.is_action_pressed("fire") and is_multiplayer_authority():
        request_fire.rpc_id(1)  # only the server

@rpc("any_peer", "call_local", "reliable")  # clients may call; acts on server
func request_fire() -> void:
    if not multiplayer.is_server():
        return
    var sender := multiplayer.get_remote_sender_id()
    if not _can_fire(sender):  # server-side validation
        return
    spawn_projectile.rpc(sender)  # broadcast the decision

# Server→clients on a client-owned node: "authority" would reject
# the server's call, so accept any peer and keep only the server's.
@rpc("any_peer", "call_local", "reliable")
func spawn_projectile(owner_id: int) -> void:
    if multiplayer.get_remote_sender_id() != 1:
        return
    _do_spawn(owner_id)
```

Transfer modes: `reliable` for input/commands/chat; `unreliable` /
`unreliable_ordered` for frequent latest-wins state. RPCs live only on
`Node` classes, carrying plain data — not `Resource`/`RefCounted`,
Objects or Callables.

### Per-node authority, set in `_enter_tree`

```gdscript
extends CharacterBody2D

func _enter_tree() -> void:
    # Node name is the owning peer id. Set authority HERE, not in
    # _ready(): a MultiplayerSpawner applies spawn data first.
    set_multiplayer_authority(name.to_int())

func _physics_process(delta: float) -> void:
    if not is_multiplayer_authority():
        return  # only the owner reads input and moves
    velocity = Input.get_vector("left", "right", "up", "down") * 200.0
    move_and_slide()
```

### Spawner + Synchronizer, configured from code

`MultiplayerSpawner` replicates spawned scenes to clients with matching
names/paths; `MultiplayerSynchronizer` syncs chosen properties from the
authority. Configure the synchronizer before it enters the tree (the
same `_enter_tree()` as authority), or spawned copies get no config:

```gdscript
func _enter_tree() -> void:
    var sync: MultiplayerSynchronizer = $MultiplayerSynchronizer
    var config := SceneReplicationConfig.new()
    config.add_property(^".:position")
    config.property_set_replication_mode(^".:position",
        SceneReplicationConfig.REPLICATION_MODE_ALWAYS)
    config.add_property(^".:health")
    config.property_set_replication_mode(^".:health",
        SceneReplicationConfig.REPLICATION_MODE_ON_CHANGE)
    sync.replication_config = config
```

Spawner: set Spawn Path, add spawnable scenes, then `add_child(p, true)`
on the authority (or `spawner.spawn(data)` with a `spawn_function` —
`spawn()` errors without one). Per-peer visibility: `public_visibility
= false` first, then `set_visibility_for(peer, true)` + `update_visibility()`.

### Host or join from the command line

```gdscript
func _ready() -> void:
    var args := OS.get_cmdline_user_args()  # only args after `--`
    if "--host" in args:
        host()
    elif "--join" in args:
        var i := args.find("--join")
        join(args[i + 1] if i + 1 < args.size() else "127.0.0.1")
```

## Gotchas

- **`The rpc node checksum failed`** → the `@rpc` method-name set differs
  between builds. Godot checksums all `@rpc` names in a script; the set must
  be identical on every peer, even unused methods. Annotations/argument
  names are **not** checksummed, so a differing `@rpc(…)` line silently
  applies each side's own settings — share one script.
- **`RPC 'x' is not allowed on node … from: 1. Mode is "authority"`** → the
  server called an `"authority"` RPC on a client-owned node. "Authority"
  means the node's authority, not the server. Use `"any_peer"` + sender
  check, or server-owned nodes for server RPCs.
- **Spawned nodes missing/unsynced** → `… unable to process the pending
spawn since it has no network ID` or `Condition "!node ||
!sync->get_replication_config_ptr()" is true`: authority or
  `replication_config` set in `_ready()`. Set both in `_enter_tree()`.
  NodePaths/names must match across peers — identical deterministic names,
  `add_child(node, true)` after setting `name`.
- **Trusting the client** → clients must never set authoritative state
  (health, hits, others' positions) directly. Send intent, validate on the
  server, broadcast the result.
- **Auth handshake hangs** → `SceneMultiplayer` auth needs `auth_callback`
  set **before** assigning `multiplayer_peer` on both sides, and both sides
  must call `complete_auth()`; otherwise the server waits forever or auth
  times out (`peer_authentication_failed`).
- **Android networking dead** → preset lacks the `INTERNET` permission.
  Paths/kinds only: never commit keystores or `.godot/export_credentials.cfg`.
- **Port already in use in the smoke test** → a previous server is still
  running; kill it (the `timeout` wrapper does) or change the port.

## Verification

Two-instance headless host/join. `--import` first on a fresh checkout.
⚠ `--check-only` parses without autoloads, so autoload-wired netcode is
missed/misreported — prove wiring with this runtime test, not a parse.

```bash
godot --headless --path . --import > import.log 2>&1
timeout 20 godot --headless --path . -- --host > server.log 2>&1 &
sleep 2
timeout 15 godot --headless --path . -- --join 127.0.0.1 > client.log 2>&1
wait
grep -nE "^ *(SCRIPT ERROR|ERROR):" server.log client.log
grep -n "connected" server.log client.log
```

PowerShell: redirect each instance to its own file first
(`Start-Process godot -ArgumentList '--headless','--path','.','--','--host'`
`-RedirectStandardOutput server.log -RedirectStandardError server.err.log`
`-PassThru`; client likewise after a sleep; `Wait-Process` both), then
`Select-String -Path server.log,client.log -Pattern 'SCRIPT ERROR|^ERROR:'`.

Exit-code doctrine: a game process's exit reflects only its runner's
`quit()`; connection/RPC/spawn errors print as `SCRIPT ERROR`/`ERROR:` and
do **not** set it (`timeout` kill ≠ failure). The log grep is the gate.

Pass criterion: both logs show the handshake prints (`peer_connected` /
`connected_to_server`), an exercised replicated action agrees on both
sides (object id + last acked state), a late join works, error grep empty.
State what was proven: static check, handshake, or synchronised play.

## Boundaries

Gate order and runner/exit-code mechanics live in `testing.md` and
`gates-and-antipatterns.md`; dedicated-server export/permissions in
`export-patterns.md` and `export-ci-security.md`. Netcode patterns only.
