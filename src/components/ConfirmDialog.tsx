"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "./Button";
import { Field, Input } from "./Input";
import { useLabels } from "./Locale";
import { Modal } from "./Modal";

export type ConfirmOptions = {
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  /** For actions that destroy something: a red confirm button, and focus starts on Cancel. */
  danger?: boolean;
  /** A word the user must type, e.g. the workspace name, before the confirm button is enabled. */
  requireText?: string;
};

export type ConfirmDialogProps = ConfirmOptions & {
  open: boolean;
  onConfirm: () => void;
  /** Called by Cancel, Escape and a click on the backdrop. */
  onCancel: () => void;
};

/**
 * A small Modal that asks before doing something. No form and no global Enter key: Enter only presses
 * the focused button, so it confirms only when focus is on the confirm button.
 */
export function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel, danger, requireText, onConfirm, onCancel }: ConfirmDialogProps) {
  const t = useLabels();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const [text, setText] = useState("");
  const [wasOpen, setWasOpen] = useState(open);
  // Every opening starts with an empty field.
  if (open !== wasOpen) {
    setWasOpen(open);
    setText("");
  }
  const blocked = !!requireText && text.trim() !== requireText.trim();

  // Runs after the Modal's own effect, which opens the dialog and focuses its first control.
  useEffect(() => {
    if (!open) return;
    const confirm = confirmRef.current;
    (danger || confirm?.disabled ? cancelRef.current : confirm)?.focus();
  }, [open, danger]);

  return (
    <Modal
      open={open}
      role="alertdialog"
      size="sm"
      hideClose
      title={title}
      description={description}
      // The dialog also reports closing after a confirm, when the parent has already set open to false.
      onClose={() => { if (open) onCancel(); }}
      footer={
        <>
          <Button ref={cancelRef} variant="ghost" onClick={onCancel}>{cancelLabel === undefined ? t.cancel : cancelLabel}</Button>
          <Button ref={confirmRef} variant="fill" color={danger ? "danger" : "primary"} disabled={blocked} onClick={onConfirm}>{confirmLabel === undefined ? t.confirm : confirmLabel}</Button>
        </>
      }
    >
      {requireText && (
        <Field label={t.typeToConfirm(requireText)}>
          <Input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} />
        </Field>
      )}
    </Modal>
  );
}

/* ---- Store: lives outside React so any module can call confirm() ---- */
type Request = ConfirmOptions & { resolve: (confirmed: boolean) => void };
type State = { request: Request | null; open: boolean };
const idle: State = { request: null, open: false };
let state = idle;
const queue: Request[] = [];
const listeners = new Set<() => void>();

const set = (next: State) => {
  state = next;
  listeners.forEach((l) => l());
};

function showNext() {
  if (state.open) return;
  const request = queue.shift();
  if (request) set({ request, open: true });
}

function settle(confirmed: boolean) {
  const { request, open } = state;
  if (!request || !open) return;
  // The request stays while closed, so the dialog closes (and gives focus back) instead of unmounting.
  set({ request, open: false });
  request.resolve(confirmed);
  setTimeout(showNext);
}

/** Asks from anywhere: `if (await confirm({ title: "Delete?" })) …`. Needs one Confirmer mounted. Calls made while a dialog is open wait their turn. */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  if (!listeners.size) return Promise.reject(new Error("confirm() needs a <Confirmer /> mounted near the root of the app."));
  return new Promise((resolve) => {
    queue.push({ ...options, resolve });
    // A task of its own, so a confirm() right after another sees the first dialog closed before it opens.
    setTimeout(showNext);
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Mount once. Renders the dialog for confirm(). */
export function Confirmer() {
  const { request, open } = useSyncExternalStore(subscribe, () => state, () => idle);
  if (!request) return null;
  const { resolve: _resolve, ...options } = request;
  void _resolve;
  return <ConfirmDialog {...options} open={open} onConfirm={() => settle(true)} onCancel={() => settle(false)} />;
}
