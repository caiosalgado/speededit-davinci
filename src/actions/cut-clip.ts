import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Razor at the playhead (Cmd+B). */
@action({ UUID: "com.caio.davinci.cut-clip" })
export class CutClip extends ShortcutButton {
	protected readonly shortcut = { key: "b", modifiers: ["command" as const] };
}
