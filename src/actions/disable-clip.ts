import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Enable or disable the selected clip (D). */
@action({ UUID: "com.caio.davinci.disable-clip" })
export class DisableClip extends ShortcutButton {
	protected readonly shortcut = { key: "d" };
}
