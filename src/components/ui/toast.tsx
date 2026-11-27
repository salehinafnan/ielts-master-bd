'use client';

import * as React from 'react';
import { Toast } from '@base-ui/react/toast';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { cn } from 'cn';

type ToastTone = 'default' | 'success' | 'error' | 'warning' | 'info';

const toastManager = Toast.createToastManager();

function showToast(tone: ToastTone, title: string, description?: string) {
  return toastManager.add({
    title,
    description,
    type: tone,
    timeout: tone === 'error' ? 6000 : 4200,
  });
}

/**
 * Imperative toast API replacing native window.alert() notifications.
 */
export const appToast = {
  show: (title: string, description?: string) => showToast('default', title, description),
  success: (title: string, description?: string) => showToast('success', title, description),
  error: (title: string, description?: string) => showToast('error', title, description),
  warning: (title: string, description?: string) => showToast('warning', title, description),
  info: (title: string, description?: string) => showToast('info', title, description),
};

function ToastIcon({ type }: { type?: string }) {
  switch (type) {
    case 'success':
      return <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />;
    case 'error':
      return <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />;
    case 'warning':
      return <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />;
    case 'info':
      return <Info className="h-4 w-4 shrink-0 text-sky-500" />;
    default:
      return <Info className="h-4 w-4 shrink-0 text-muted-foreground" />;
  }
}

function ToastViewportList() {
  const { toasts } = Toast.useToastManager();

  return (
    <Toast.Viewport className="fixed bottom-4 right-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 outline-none">
      {toasts.map((toast) => (
        <Toast.Root
          key={toast.id}
          toast={toast}
          className={cn(
            'group relative flex items-start gap-3 rounded-xl border border-border bg-card p-3.5 pr-8 text-card-foreground shadow-lg transition-all duration-200',
            'data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0 data-[ending-style]:translate-y-2 data-[ending-style]:opacity-0'
          )}
        >
          <ToastIcon type={toast.type} />
          <Toast.Content className="min-w-0 flex-1 space-y-0.5">
            {toast.title && (
              <Toast.Title className="text-xs font-semibold text-foreground leading-snug">
                {toast.title}
              </Toast.Title>
            )}
            {toast.description && (
              <Toast.Description className="text-xs text-muted-foreground leading-relaxed">
                {toast.description}
              </Toast.Description>
            )}
          </Toast.Content>
          <Toast.Close
            aria-label="Dismiss notification"
            className="absolute right-2.5 top-2.5 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </Toast.Close>
        </Toast.Root>
      ))}
    </Toast.Viewport>
  );
}

/**
 * Global toast provider mounted at root layout.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <Toast.Provider toastManager={toastManager} limit={4}>
      {children}
      <Toast.Portal>
        <ToastViewportList />
      </Toast.Portal>
    </Toast.Provider>
  );
}
