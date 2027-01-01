import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Ripple trim the start to the playhead (Cmd+Shift+[). */
@action({ UUID: "com.caio.davinci.cut-delete-left" })
export class CutDeleteLeft extends ShortcutButton {
	protected readonly shortcut = { key: 33, modifiers: ["command" as const, "shift" as const] };
}
