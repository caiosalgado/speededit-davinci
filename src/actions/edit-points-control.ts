import { action } from "@elgato/streamdeck";
import { ShortcutDial } from "./shortcut-dial";

/**
 * Turn: nudge the selected edit point by several frames (Shift+, / Shift+.).
 * This trims the clips, it does not move the playhead. Press: change which side
 * of the cut is selected (U). Resolve does not report the side, so none is shown.
 */
@action({ UUID: "com.caio.davinci.edit-points-control" })
export class EditPointsControl extends ShortcutDial {
	protected idle() {
		return { title: "Edit Point", value: "Nudge" };
	}

	protected rotation(clockwise: boolean) {
		return {
			shortcut: { key: clockwise ? 47 : 43, modifiers: ["shift" as const] },
			feedback: { title: "Nudge Edit", value: clockwise ? "→" : "←" }
		};
	}

	protected press() {
		return { shortcut: { key: "u" }, feedback: () => ({ title: "Edit Side", value: "U" }) };
	}
}
