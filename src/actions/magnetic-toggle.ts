import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Timeline snapping on or off (N). */
@action({ UUID: "com.caio.davinci.magnetic-toggle" })
export class MagneticToggle extends ShortcutButton {
	protected readonly shortcut = { key: "n" };
}
