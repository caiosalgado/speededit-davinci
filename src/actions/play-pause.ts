import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Play or pause (Space). */
@action({ UUID: "com.caio.davinci.play-pause" })
export class PlayPause extends ShortcutButton {
	protected readonly shortcut = { key: 49 };
}
