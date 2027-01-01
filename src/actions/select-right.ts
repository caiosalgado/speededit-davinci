import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Select the clip under the playhead and all after it (Option+Y). */
@action({ UUID: "com.caio.davinci.select-right" })
export class SelectRight extends ShortcutButton {
	protected readonly shortcut = { key: "y", modifiers: ["option" as const] };
}
