import { action, KeyDownEvent, SingletonAction, WillAppearEvent } from "@elgato/streamdeck";
import { sendShortcut } from "../utils/keyboard";

/**
 * Switch between Selection (A) and Trim (T) mode. The mode is the key's own
 * state (0 = Selection, 1 = Trim), so the icon and the shortcut always agree.
 */
@action({ UUID: "com.caio.davinci.trim-clip" })
export class TrimClip extends SingletonAction {
	override async onWillAppear(ev: WillAppearEvent): Promise<void> {
		await ev.action.setTitle("");
	}

	override async onKeyDown(ev: KeyDownEvent): Promise<void> {
		const inTrimMode = ev.payload.state === 1;
		try {
			await sendShortcut({ key: inTrimMode ? "a" : "t" });
		} catch {
			await ev.action.showAlert();
		}
	}
}
