"use client";

import { create } from "zustand";
import { Modal } from "./ui";

interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface ConfirmState extends Partial<ConfirmOptions> {
  open: boolean;
  resolve?: (v: boolean) => void;
  request: (o: ConfirmOptions) => Promise<boolean>;
  close: (v: boolean) => void;
}

const useConfirmStore = create<ConfirmState>((set, get) => ({
  open: false,
  request: (o) =>
    new Promise<boolean>((resolve) => set({ open: true, resolve, ...o })),
  close: (v) => {
    get().resolve?.(v);
    set({ open: false, resolve: undefined });
  },
}));

/** Promise-based replacement for window.confirm(). */
export function confirm(o: ConfirmOptions): Promise<boolean> {
  return useConfirmStore.getState().request(o);
}

/** Rendered once inside the app shell. */
export function ConfirmHost() {
  const open = useConfirmStore((s) => s.open);
  const title = useConfirmStore((s) => s.title);
  const message = useConfirmStore((s) => s.message);
  const confirmLabel = useConfirmStore((s) => s.confirmLabel);
  const cancelLabel = useConfirmStore((s) => s.cancelLabel);
  const danger = useConfirmStore((s) => s.danger);
  const close = useConfirmStore((s) => s.close);

  return (
    <Modal open={open} onClose={() => close(false)} width={420}>
      <div className="p-6">
        <div className="font-display text-lg font-bold">{title}</div>
        {message && (
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            {message}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2.5">
          <button className="btn btn-ghost" onClick={() => close(false)}>
            {cancelLabel ?? "Cancel"}
          </button>
          <button
            className="btn"
            autoFocus
            style={
              danger
                ? { background: "var(--neg)", color: "#fff" }
                : { background: "var(--accent)", color: "var(--on-accent)" }
            }
            onClick={() => close(true)}
          >
            {confirmLabel ?? "Confirm"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
