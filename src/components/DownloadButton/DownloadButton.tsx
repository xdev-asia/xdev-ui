import { useState, type JSX, type ReactNode } from "react";
import { cx } from "../../internal/cx";
import { saveBlob, toBlob } from "../../internal/download";
import { Button, type ButtonVariant } from "../Button/Button";

export interface DownloadButtonLabels {
  /** Button text after `build` failed; a click tries again. */
  failed: string;
}

const DEFAULT_LABELS: DownloadButtonLabels = { failed: "Download failed, try again" };

export interface DownloadButtonProps {
  /** Name the browser saves the file under ("triage-bot.postman_collection.json"). */
  filename: string;
  /** Builds the file on click. A string becomes a Blob of `type`; a Blob (binary: an image, a PDF) is saved with its own type. Throw or reject to show the failed state. */
  build: () => Promise<string | Blob> | string | Blob;
  /** MIME type of a string from `build`. Default "text/plain;charset=utf-8". */
  type?: string;
  /** The verb and the object ("Download Postman collection"). */
  children: ReactNode;
  /** Default "secondary". */
  variant?: Exclude<ButtonVariant, "link">;
  /** Default "md"; "sm" in tables and card heads. */
  size?: "sm" | "md";
  /** Turn it off when the file cannot be built for this row; say why nearby. */
  disabled?: boolean;
  /** Called with what `build` threw, e.g. to show the reason in a Toast. */
  onError?: (error: unknown) => void;
  /** Override the English defaults (e.g. for vi). */
  labels?: Partial<DownloadButtonLabels>;
  className?: string;
}

export type DownloadState = "idle" | "busy" | "failed";

/** Button that builds a file when clicked and saves it, busy while it builds and saying so in words when it fails. */
export function DownloadButton({ filename, build, type = "text/plain;charset=utf-8", children, variant = "secondary", size = "md", disabled, onError, labels, className }: DownloadButtonProps): JSX.Element {
  const l = { ...DEFAULT_LABELS, ...labels };
  const [state, setState] = useState<DownloadState>("idle");

  const run = async (): Promise<void> => {
    setState("busy");
    try {
      saveBlob(toBlob(await build(), type), filename);
      setState("idle");
    } catch (error) {
      setState("failed");
      onError?.(error);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      icon={state === "failed" ? "alert" : "download"}
      busy={state === "busy"}
      disabled={disabled}
      className={cx("x-download-button", className)}
      data-state={state}
      onClick={() => void run()}
    >
      <span aria-live="polite">{state === "failed" ? l.failed : children}</span>
    </Button>
  );
}
