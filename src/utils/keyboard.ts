import streamDeck from "@elgato/streamdeck";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export type Modifier = "command" | "shift" | "option" | "control";

/** A key to send: a character, or a macOS key code for keys that have no character. */
export type Shortcut = {
	key: string | number;
	modifiers?: Modifier[];
};

type Job = { stroke: string; count: number; done: Promise<void>; started: boolean };

let lastJob: Job | undefined;

function toAppleScript({ key, modifiers = [] }: Shortcut): string {
	const stroke = typeof key === "number" ? `key code ${key}` : `keystroke "${key}"`;
	return modifiers.length ? `${stroke} using {${modifiers.map((m) => `${m} down`).join(", ")}}` : stroke;
}

/**
 * Brings Resolve to the front and only then sends the keys. If Resolve does not
 * come to the front, nothing is sent, so a Delete never reaches another app.
 */
function buildScript(stroke: string, count: number): string {
	return `tell application "System Events"
	if not (exists process "Resolve") then error "DaVinci Resolve is not running"
	set wasFront to (name of first process whose frontmost is true) is "Resolve"
end tell
if not wasFront then
	tell application "DaVinci Resolve" to activate
	repeat 20 times
		delay 0.05
		tell application "System Events" to set isFront to (name of first process whose frontmost is true) is "Resolve"
		if isFront then exit repeat
	end repeat
	if not isFront then error "DaVinci Resolve did not come to the front"
	delay 0.1
end if
tell application "System Events"
	repeat ${count} times
		${stroke}
	end repeat
end tell`;
}

/**
 * Sends a shortcut to DaVinci Resolve. Calls run one at a time, in order. Equal
 * shortcuts that are still waiting are merged, so fast dial turns keep every step.
 */
export function sendShortcut(shortcut: Shortcut, count = 1): Promise<void> {
	const stroke = toAppleScript(shortcut);

	if (lastJob && !lastJob.started && lastJob.stroke === stroke) {
		lastJob.count += count;
		return lastJob.done;
	}

	const previous = lastJob?.done ?? Promise.resolve();
	const job: Job = { stroke, count, started: false, done: Promise.resolve() };
	job.done = previous
		.catch(() => undefined)
		.then(async () => {
			job.started = true;
			try {
				await execFileAsync("osascript", ["-e", buildScript(job.stroke, job.count)], { timeout: 10_000 });
			} catch (error) {
				streamDeck.logger.error(`Could not send "${job.stroke}" to DaVinci Resolve:`, error);
				throw error;
			}
		});
	lastJob = job;
	return job.done;
}
