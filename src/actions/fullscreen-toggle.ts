import { action } from "@elgato/streamdeck";
import { ShortcutButton } from "./shortcut-button";

/** Cinema viewer on or off (Cmd+F). */
@action({ UUID: "com.caio.davinci.fullscreen-toggle" })
export class FullscreenToggle extends ShortcutButton {
	protected readonly shortcut = { key: "f", modifiers: ["command" as const] };
}
