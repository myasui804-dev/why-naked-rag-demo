"use client";

import { useEffect, useId, useRef } from "react";
import { AlertCircle, FileCode2, X } from "lucide-react";
import type { SourceDocument } from "@/data/demoScenario";

interface SourceDocumentModalProps {
  doc: SourceDocument | null;
  onClose: () => void;
}

export function SourceDocumentModal({ doc, onClose }: SourceDocumentModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (doc) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [doc]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    // Fallback light-dismiss for browsers without native closedBy support (e.g. Safari)
    let cleanupLightDismiss: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupLightDismiss = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupLightDismiss?.();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
      className="m-auto w-[min(92vw,42rem)] max-h-[85dvh] rounded-xl border border-slate-700/80 bg-[#0b1322] p-0 text-slate-100 shadow-2xl shadow-black/80"
    >
      {doc && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-[#080f1c] px-5 py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                {doc.docType}
              </span>
              <h1 id={titleId} className="truncate text-base font-bold text-white">
                {doc.title}
              </h1>
              <span className="hidden sm:inline font-mono text-xs text-slate-400">
                {doc.fileName}
              </span>
            </div>
            <form method="dialog">
              <button
                type="submit"
                autoFocus
                aria-label="閉じる"
                className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-300 transition-colors hover:border-slate-500 hover:bg-slate-700 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className="space-y-3.5 overflow-y-auto p-5">
            <div className="flex items-start gap-2 rounded-lg border border-cyan-500/30 bg-cyan-950/25 px-3.5 py-2.5 text-xs text-cyan-200">
              <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
              <div>
                <div className="font-semibold text-cyan-300">抽出対象レコード / 条項</div>
                <div className="mt-0.5 font-mono text-[12px] text-slate-100">
                  {doc.highlightLine}
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
                <span className="font-medium">元の業務データ（{doc.fileName}）</span>
                <span>分断保存・結合キー未定義</span>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#050912] p-3.5 font-mono text-xs leading-relaxed text-slate-200">
                {doc.rawContent}
              </pre>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-rose-500/35 bg-rose-950/25 px-3.5 py-2.5 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <div>
                <span className="font-bold text-rose-300">裸のRAGが見落とす構造的盲点：</span>
                {doc.ragBlindSpot}
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-slate-800 bg-[#080f1c] px-5 py-2.5">
            <form method="dialog">
              <button
                type="submit"
                className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-1.5 text-xs font-semibold text-slate-100 transition-colors hover:bg-slate-700"
              >
                閉じて比較画面に戻る (Esc)
              </button>
            </form>
          </div>
        </div>
      )}
    </dialog>
  );
}
