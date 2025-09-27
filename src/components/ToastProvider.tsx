// components/ToastProvider.tsx
"use client";

import React, { createContext, useContext, useState } from "react";

type Toast = { id: string; message: string; type?: "info" | "success" | "error" };
type ToastContextType = { push: (message: string, type?: Toast["type"]) => void };

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = (message: string, type: Toast["type"] = "info") => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 4000);
  };

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-50">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={
              "px-4 py-2 rounded shadow text-white text-sm max-w-xs break-words " +
              (t.type === "success" ? "bg-green-600" : t.type === "error" ? "bg-red-600" : "bg-sky-600")
            }
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
};
