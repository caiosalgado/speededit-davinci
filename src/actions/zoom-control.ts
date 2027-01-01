import { action } from "@elgato/streamdeck";
import { ShortcutDial } from "./shortcut-dial";

/** Turn: zoom the timeline (Cmd+= / Cmd+-). Press: fit to the window (Shift+Z). */
@action({ UUID: "com.caio.davinci.zoom-control" })
export class ZoomControl extends ShortcutDial {
	protected idle() {
		return { title: "Zoom", value: "Ready" };
	}

	protected rotation(clockwise: boolean) {
		return {
			shortcut: { key: clockwise ? 24 : 27, modifiers: ["command" as const] },
			feedback: clockwise ? { title: "Zoom In", value: "+" } : { title: "Zoom Out", value: "-" }
		};
	}

	protected press() {
		return { shortcut: { key: "z", modifiers: ["shift" as const] }, feedback: () => ({ title: "Zoom", value: "Fit" }) };
	}
}
