"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleAlert, X } from "lucide-react";

export function AdminToast({ title, message, closeLabel, isError, cleanupPath }: { title: string; message: string; closeLabel: string; isError: boolean; cleanupPath: string }) {
  const router = useRouter();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 4500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (visible) return;
    const timer = window.setTimeout(() => router.replace(cleanupPath, { scroll: false }), 200);
    return () => window.clearTimeout(timer);
  }, [cleanupPath, router, visible]);

  return <div role={isError ? "alert" : "status"} aria-live={isError ? "assertive" : "polite"} className={`fixed left-4 right-4 top-4 z-[80] mx-auto flex max-w-md items-start gap-3 rounded-2xl border bg-white p-4 shadow-xl shadow-slate-900/10 transition duration-200 sm:left-1/2 sm:right-auto sm:top-6 sm:mx-0 sm:w-full sm:-translate-x-1/2 ${visible ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"} ${isError ? "border-red-200 text-red-700" : "border-emerald-200 text-emerald-700"}`}>
    <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${isError ? "bg-red-50" : "bg-emerald-50"}`}>{isError ? <CircleAlert size={19}/> : <CheckCircle2 size={19}/>}</span>
    <div className="min-w-0 flex-1"><p className="font-semibold">{title}</p><p className="mt-0.5 text-sm leading-5 text-slate-600">{message}</p></div>
    <button type="button" onClick={() => setVisible(false)} aria-label={closeLabel} className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={16}/></button>
  </div>;
}
