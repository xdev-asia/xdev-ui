import { useState, type JSX, type ReactNode } from "react";
import type { IconName } from "../../icons";
import { Button } from "../Button/Button";
import { Dialog } from "../Dialog/Dialog";
import { Field } from "../Field/Field";
import { Icon } from "../Icon/Icon";

export interface ConfirmDialogLabels {
  /** Cancel button. */
  cancel: string;
  /** Shown in the dialog when `onConfirm` fails with no message of its own. */
  error: string;
  /** Label of the type-to-confirm box when `requireLabel` is not given. */
  typeToConfirm: (text: string) => string;
}

const DEFAULT_LABELS: ConfirmDialogLabels = {
  cancel: "Cancel",
  error: "Something went wrong. Try again.",
  typeToConfirm: (text) => `Type ${text} to confirm`,
};

export interface ConfirmDialogProps {
  /** false renders nothing; closing resets the typed text and the error. Default true, so mounting it also opens it. */
  open?: boolean;
  /** The question, naming the object: "Delete knowledge base Ward 4?". */
  title: ReactNode;
  /** One or two sentences on the consequence. */
  message?: ReactNode;
  /** The verb that repeats the title ("Delete knowledge base"). */
  confirmLabel: string;
  /** "danger" (default): danger confirm button, a warning icon before the message and a trash icon on the button. "default": primary button with a check icon. */
  tone?: "danger" | "default";
  /** Icon on the confirm button instead of the tone's (trash or check); `null` shows none. Pass it when a danger action deletes nothing ("lock", "sign-out"). */
  confirmIcon?: IconName | null;
  /** The user must type exactly this text (no trimming, case-sensitive) before the confirm button turns on. */
  requireText?: string;
  /** Label of the type-to-confirm box. Default `labels.typeToConfirm(requireText)`. */
  requireLabel?: ReactNode;
  /** Cancel, Esc and the close request. Not called while confirming. */
  onCancel: () => void;
  /** The action. While its promise is pending the dialog is busy; if it rejects, the error's message shows in the dialog and it stays open. Close the dialog (set `open` false) once it succeeds. */
  onConfirm: () => Promise<void> | void;
  /** Override the English defaults (e.g. for vi). */
  labels?: Partial<ConfirmDialogLabels>;
  /** false renders the markup only, in place (previews). Default true. */
  modal?: boolean;
  /** With `modal`, render into `document.body` once mounted. Default true. */
  portal?: boolean;
}

/** The message of a failed `onConfirm`, or `fallback` when it carries none. Pure. */
export function confirmErrorText(caught: unknown, fallback: string): string {
  if (caught instanceof Error && caught.message.trim()) return caught.message;
  if (typeof caught === "string" && caught.trim()) return caught;
  return fallback;
}

/** Asks before an action that cannot be undone, runs it, and keeps the dialog open with the error when it fails. */
export function ConfirmDialog(props: ConfirmDialogProps): JSX.Element | null {
  if (props.open === false) return null;
  // State lives in the panel, so closing (unmounting it) clears the typed text and the error.
  return <ConfirmDialogPanel {...props} />;
}

function ConfirmDialogPanel({
  title,
  message,
  confirmLabel,
  tone = "danger",
  confirmIcon,
  requireText,
  requireLabel,
  onCancel,
  onConfirm,
  labels,
  modal = true,
  portal = true,
}: ConfirmDialogProps): JSX.Element {
  const l = { ...DEFAULT_LABELS, ...labels };
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const danger = tone === "danger";
  const locked = requireText !== undefined && typed !== requireText;
  const icon = confirmIcon === undefined ? (danger ? "trash" : "check") : (confirmIcon ?? undefined);

  // Caught here, not left to the caller: an unhandled rejection would end `busy` with the dialog still open and nothing said.
  const run = async (): Promise<void> => {
    if (busy || locked) return;
    setBusy(true);
    setFailure(null);
    try {
      await onConfirm();
    } catch (caught) {
      setFailure(confirmErrorText(caught, l.error));
    } finally {
      setBusy(false);
    }
  };

  const cancel = (): void => {
    if (busy) return;
    setFailure(null);
    // A reopened dialog with the name still typed would confirm in one click.
    setTyped("");
    onCancel();
  };

  return (
    <Dialog
      modal={modal}
      portal={portal}
      alert
      busy={busy}
      title={title}
      body="plain"
      onCancel={cancel}
      actions={
        <>
          {/* Dialog starts on the first control of its body, which would be a link in the message. */}
          <Button variant="secondary" disabled={busy} onClick={cancel} autoFocus={modal && requireText === undefined}>
            {l.cancel}
          </Button>
          <Button variant={danger ? "danger" : "primary"} icon={icon} busy={busy} disabled={locked} onClick={() => void run()}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="x-confirm-body">
        {message != null ? (
          <div className="x-confirm-message">
            {danger ? <Icon name="warn" className="x-confirm-warn" /> : null}
            <div className="x-confirm-text">{message}</div>
          </div>
        ) : null}
        {requireText !== undefined ? (
          <Field
            label={requireLabel ?? l.typeToConfirm(requireText)}
            value={typed}
            disabled={busy}
            autoFocus={modal}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onChange={(e) => setTyped(e.target.value)}
          />
        ) : null}
        {failure ? (
          <p className="x-confirm-error" role="alert">
            {failure}
          </p>
        ) : null}
      </div>
    </Dialog>
  );
}
