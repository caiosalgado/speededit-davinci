// Runs the built plugin against a fake Stream Deck and a fake `osascript`,
// and checks which keys each button and dial would send. Resolve is not needed.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, beforeEach, test } from "node:test";
import { WebSocketServer } from "ws";

const pluginDir = path.resolve(import.meta.dirname, "../com.caio.davinci.sdPlugin");
const manifest = JSON.parse(fs.readFileSync(path.join(pluginDir, "manifest.json"), "utf8"));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "speededit-"));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const received = [];
let server, child, socket;

const scripts = () =>
	fs.readdirSync(tmp).filter((f) => f.startsWith("call-")).sort().map((f) => fs.readFileSync(path.join(tmp, f), "utf8"));
const keys = () =>
	scripts().map((s) => {
		const [, count, stroke] = s.match(/repeat (\d+) times\n\t\t((?:key|keystroke).*)\n/);
		return `${stroke} x${count}`;
	});

function send(name, event, payload = {}) {
	const action = `com.caio.davinci.${name}`;
	const controller = manifest.Actions.find((a) => a.UUID === action).Controllers[0];
	socket.send(JSON.stringify({
		action, event, context: name, device: "d",
		payload: { settings: {}, coordinates: { column: 0, row: 0 }, isInMultiAction: false, state: 0, controller, ...payload }
	}));
}

async function waitFor(check, what) {
	for (let i = 0; i < 100; i++) {
		if (check()) return;
		await sleep(50);
	}
	assert.fail(`timed out waiting for ${what}`);
}

before(async () => {
	// Run a copy, because the plugin writes its logs next to its manifest.
	const copy = path.join(tmp, "plugin");
	fs.cpSync(path.join(pluginDir, "bin"), path.join(copy, "bin"), { recursive: true });
	fs.copyFileSync(path.join(pluginDir, "manifest.json"), path.join(copy, "manifest.json"));
	fs.writeFileSync(path.join(tmp, "osascript"), `#!/bin/sh
n=$(ls "${tmp}" | grep -c call-)
printf '%s' "$2" > "${tmp}/part" && mv "${tmp}/part" "${tmp}/call-$(printf %03d $n)"
sleep 0.15
if [ -e "${tmp}/fail" ]; then echo "not running" >&2; exit 1; fi
`, { mode: 0o755 });
	server = new WebSocketServer({ port: 0 });
	const connected = new Promise((resolve, reject) => {
		server.once("connection", resolve);
		setTimeout(() => reject(new Error("the plugin did not connect")), 10_000).unref();
	});
	const info = {
		application: { font: "", language: "en", platform: "mac", platformVersion: "15", version: "7.0.0" },
		plugin: { uuid: manifest.UUID, version: manifest.Version },
		devicePixelRatio: 2, colors: {}, devices: [{ id: "d", name: "SD+", size: { columns: 4, rows: 2 }, type: 7 }]
	};
	child = spawn(process.execPath, [path.join(copy, manifest.CodePath), "-port", server.address().port,
		"-pluginUUID", "test", "-registerEvent", "registerPlugin", "-info", JSON.stringify(info)],
		{ cwd: copy, env: { ...process.env, PATH: `${tmp}:${process.env.PATH}` }, stdio: "inherit" });
	socket = await connected;
	socket.on("message", (m) => received.push(JSON.parse(m)));
	await waitFor(() => received.some((m) => m.event === "registerPlugin"), "the plugin to register");
	for (const a of manifest.Actions) send(a.UUID.split(".").pop(), "willAppear");
	await sleep(200);
});

after(() => {
	child?.kill();
	server?.close();
	fs.rmSync(tmp, { recursive: true, force: true });
});

beforeEach(() => {
	for (const f of fs.readdirSync(tmp)) if (f !== "osascript" && !fs.statSync(path.join(tmp, f)).isDirectory()) fs.rmSync(path.join(tmp, f));
	received.length = 0;
});

const buttons = {
	"cut-clip": 'keystroke "b" using {command down}',
	"magnetic-toggle": 'keystroke "n"',
	"disable-clip": 'keystroke "d"',
	"trim-clip": 'keystroke "t"',
	"move-clip-up": "key code 126 using {option down}",
	"move-clip-down": "key code 125 using {option down}",
	"select-right": 'keystroke "y" using {option down}',
	"select-left": 'keystroke "y" using {option down, command down}',
	"cut-delete-right": "key code 30 using {command down, shift down}",
	"cut-delete-left": "key code 33 using {command down, shift down}",
	"fullscreen-toggle": 'keystroke "f" using {command down}',
	"play-reverse": 'keystroke "j"',
	"play-forward": 'keystroke "l"',
	"play-pause": "key code 49",
	"delete-clip": "key code 51",
	"ripple-delete": "key code 51 using {shift down}"
};
const dials = {
	"zoom-control": ["key code 24 using {command down}", "key code 27 using {command down}", 'keystroke "z" using {shift down}'],
	"playhead-control": ["key code 124", "key code 123", null],
	"jump-control": ["key code 125", "key code 126", 'keystroke "v"'],
	"edit-points-control": ["key code 47 using {shift down}", "key code 43 using {shift down}", 'keystroke "u"']
};

test("every action in the manifest is covered here", () => {
	assert.deepEqual(
		manifest.Actions.map((a) => a.UUID.split(".").pop()).sort(),
		[...Object.keys(buttons), ...Object.keys(dials)].sort()
	);
});

test("the manifest passes no stray argument to Node", () => {
	// Stream Deck hands any other "Debug" text to Node as if it were a file to run.
	assert.ok([undefined, "enabled", "break"].includes(manifest.Nodejs.Debug));
});

test("dials use a layout that can show the value", () => {
	for (const a of manifest.Actions.filter((a) => a.Controllers.includes("Encoder"))) assert.equal(a.Encoder.layout, "$A1");
});

for (const [name, stroke] of Object.entries(buttons)) {
	test(`button ${name}`, async () => {
		send(name, "keyDown");
		await waitFor(() => scripts().length === 1, "one key");
		assert.deepEqual(keys(), [`${stroke} x1`]);
	});
}

test("trim toggle follows the state of the key", async () => {
	send("trim-clip", "keyDown", { state: 1 });
	await waitFor(() => scripts().length === 1, "one key");
	assert.deepEqual(keys(), ['keystroke "a" x1']);
});

for (const [name, [right, left, press]] of Object.entries(dials)) {
	test(`dial ${name}`, async () => {
		send(name, "dialRotate", { ticks: 5, pressed: false });
		send(name, "dialRotate", { ticks: -2, pressed: false });
		if (press) send(name, "dialDown");
		const expected = [`${right} x5`, `${left} x2`, ...(press ? [`${press} x1`] : [])];
		await waitFor(() => scripts().length === expected.length, "all keys");
		assert.deepEqual(keys(), expected);
	});
}

test("a fast turn keeps every step", async () => {
	for (let i = 0; i < 20; i++) send("jump-control", "dialRotate", { ticks: 1, pressed: false });
	await sleep(1200);
	const total = keys().reduce((sum, k) => sum + Number(k.split(" x")[1]), 0);
	assert.equal(total, 20);
	assert.ok(keys().length < 5, `merged into ${keys().length} calls`);
});

test("fast mode adds Shift", async () => {
	send("playhead-control", "dialDown");
	await sleep(50);
	send("playhead-control", "dialRotate", { ticks: 1, pressed: false });
	await waitFor(() => scripts().length === 1, "one key");
	assert.deepEqual(keys(), ["key code 124 using {shift down} x1"]);
	send("playhead-control", "dialDown");
	await waitFor(() => received.some((m) => m.payload?.value === "Normal"), "normal mode");
});

test("a failure shows an alert, and the next press still works", async () => {
	fs.writeFileSync(path.join(tmp, "fail"), "");
	send("cut-clip", "keyDown");
	send("zoom-control", "dialRotate", { ticks: 1, pressed: false });
	await waitFor(() => received.filter((m) => m.event === "showAlert").length === 2, "two alerts");
	fs.rmSync(path.join(tmp, "fail"));
	send("play-pause", "keyDown");
	await waitFor(() => scripts().length === 3, "the next key");
});

test("the AppleScript compiles", { skip: !fs.existsSync("/Applications/DaVinci Resolve/DaVinci Resolve.app") }, async () => {
	send("ripple-delete", "keyDown");
	await waitFor(() => scripts().length === 1, "one key");
	execFileSync("/usr/bin/osacompile", ["-o", path.join(tmp, "check.scpt"), "-e", scripts()[0]]);
});
