import { KeyDownEvent, SingletonAction, WillAppearEvent } from "@elgato/streamdeck";
import { sendShortcut, type Shortcut } from "../utils/keyboard";

/** A button that sends one shortcut, and shows the Stream Deck alert when it fails. */
export abstract class ShortcutButton extends SingletonAction {
	protected abstract readonly shortcut: Shortcut;

	/** Clear the title so no text covers the icon. */
	override async onWillAppear(ev: WillAppearEvent): Promise<void> {
		await ev.action.setTitle("");
	}

	override async onKeyDown(ev: KeyDownEvent): Promise<void> {
		try {
			await sendShortcut(this.shortcut);
		} catch {
			await ev.action.showAlert();
		}
	}
}
