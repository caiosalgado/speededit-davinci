import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Play forward (L). */
@action({ UUID: "com.caio.davinci.play-forward" })
export class PlayForward extends ShortcutButton {
	protected readonly shortcut = { key: "l" };
}
