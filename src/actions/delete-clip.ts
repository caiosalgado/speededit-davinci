import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Delete the selection and leave a gap (Backspace). */
@action({ UUID: "com.caio.davinci.delete-clip" })
export class DeleteClip extends ShortcutButton {
	protected readonly shortcut = { key: 51 };
}
