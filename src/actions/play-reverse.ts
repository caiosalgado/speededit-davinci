import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Play in reverse (J). */
@action({ UUID: "com.caio.davinci.play-reverse" })
export class PlayReverse extends ShortcutButton {
	protected readonly shortcut = { key: "j" };
}
