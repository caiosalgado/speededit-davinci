import { action } from "@elgato/streamdeck";
import { ShortcutDial } from "./shortcut-dial";

/** Turn: go to the previous or next cut (Up / Down). Press: select the nearest edit point (V). */
@action({ UUID: "com.caio.davinci.jump-control" })
export class JumpControl extends ShortcutDial {
	protected idle() {
		return { title: "Jump", value: "↕" };
	}

	protected rotation(clockwise: boolean) {
		return {
			shortcut: { key: clockwise ? 125 : 126 },
			feedback: clockwise ? { title: "Next Cut", value: "↓" } : { title: "Previous Cut", value: "↑" }
		};
	}

	protected press() {
		return { shortcut: { key: "v" }, feedback: () => ({ title: "Edit Point", value: "V" }) };
	}
}
