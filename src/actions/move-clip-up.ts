import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Move the clip one track up (Option+Up). */
@action({ UUID: "com.caio.davinci.move-clip-up" })
export class MoveClipUp extends ShortcutButton {
	protected readonly shortcut = { key: 126, modifiers: ["option" as const] };
}
