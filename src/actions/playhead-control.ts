import { action } from "@elgato/streamdeck";
import { ShortcutDial } from "./shortcut-dial";

/** Turn: move the playhead one frame, or one second in fast mode. Press: switch the mode. */
@action({ UUID: "com.caio.davinci.playhead-control" })
export class PlayheadControl extends ShortcutDial {
	private fast = false;

	protected idle() {
		return { title: "Playhead", value: this.fast ? "Fast" : "Normal" };
	}

	protected rotation(clockwise: boolean) {
		return {
			shortcut: { key: clockwise ? 124 : 123, modifiers: this.fast ? ["shift" as const] : [] },
			feedback: { title: "Playhead", value: `${clockwise ? "→" : "←"} ${this.fast ? "Fast" : "Normal"}` }
		};
	}

	protected press() {
		this.fast = !this.fast;
		return { feedback: () => this.idle() };
	}
}
