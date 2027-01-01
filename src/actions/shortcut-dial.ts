import { DialAction, DialDownEvent, DialRotateEvent, SingletonAction, WillAppearEvent } from "@elgato/streamdeck";
import { sendShortcut, type Shortcut } from "../utils/keyboard";

type Feedback = { title: string; value: string };

/** Shared behaviour of the dials: send the keys, show feedback, then go back to the idle text. */
export abstract class ShortcutDial extends SingletonAction {
	private readonly timers = new Map<string, NodeJS.Timeout>();

	/** Text shown when nothing is happening. */
	protected abstract idle(): Feedback;

	/** Shortcut and feedback for one step in each direction. */
	protected abstract rotation(clockwise: boolean): { shortcut: Shortcut; feedback: Feedback };

	/** Shortcut and feedback for a press. */
	protected abstract press(): { shortcut?: Shortcut; feedback: () => Feedback };

	override async onWillAppear(ev: WillAppearEvent): Promise<void> {
		if (ev.action.isDial()) await ev.action.setFeedback(this.idle());
	}

	override async onDialRotate(ev: DialRotateEvent): Promise<void> {
		const { ticks } = ev.payload;
		if (ticks === 0) return;
		const { shortcut, feedback } = this.rotation(ticks > 0);
		await this.run(ev.action, () => sendShortcut(shortcut, Math.abs(ticks)), () => feedback);
	}

	override async onDialDown(ev: DialDownEvent): Promise<void> {
		const { shortcut, feedback } = this.press();
		await this.run(ev.action, async () => shortcut && sendShortcut(shortcut), feedback);
	}

	private async run(dial: DialAction, send: () => Promise<unknown>, feedback: () => Feedback): Promise<void> {
		try {
			await send();
			await dial.setFeedback(feedback());
		} catch {
			await dial.setFeedback({ title: "Error", value: "!" });
			await dial.showAlert();
		}
		clearTimeout(this.timers.get(dial.id));
		this.timers.set(dial.id, setTimeout(() => void dial.setFeedback(this.idle()), 1000));
	}
}
