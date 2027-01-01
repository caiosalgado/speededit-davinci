import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Delete the selection and close the gap (Shift+Backspace). */
@action({ UUID: "com.caio.davinci.ripple-delete" })
export class RippleDelete extends ShortcutButton {
	protected readonly shortcut = { key: 51, modifiers: ["shift" as const] };
}
