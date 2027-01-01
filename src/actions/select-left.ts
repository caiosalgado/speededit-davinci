import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Select the clip under the playhead and all before it (Option+Cmd+Y). */
@action({ UUID: "com.caio.davinci.select-left" })
export class SelectLeft extends ShortcutButton {
	protected readonly shortcut = { key: "y", modifiers: ["option" as const, "command" as const] };
}
