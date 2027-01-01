import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Ripple trim the end to the playhead (Cmd+Shift+]). */
@action({ UUID: "com.caio.davinci.cut-delete-right" })
export class CutDeleteRight extends ShortcutButton {
	protected readonly shortcut = { key: 30, modifiers: ["command" as const, "shift" as const] };
}
