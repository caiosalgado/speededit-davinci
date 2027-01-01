import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Move the clip one track down (Option+Down). */
@action({ UUID: "com.caio.davinci.move-clip-down" })
export class MoveClipDown extends ShortcutButton {
	protected readonly shortcut = { key: 125, modifiers: ["option" as const] };
}
