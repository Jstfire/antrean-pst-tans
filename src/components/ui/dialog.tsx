import Dialog from 'corvu/dialog';
import { type ParentComponent, type Component, splitProps, type JSX } from 'solid-js';

export const DialogRoot = Dialog;
export const DialogTrigger = Dialog.Trigger;
export const DialogClose = Dialog.Close;

export const DialogContent: ParentComponent<{ class?: string }> = (props) => {
  return (
    <Dialog.Portal>
      <Dialog.Overlay class="fixed inset-0 z-50 bg-black/50 data-[expanded]:animate-in data-[expanded]:fade-in data-[collapsed]:animate-out data-[collapsed]:fade-out" />
      <Dialog.Content
        class={`fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-900 data-[expanded]:animate-in data-[expanded]:fade-in data-[expanded]:zoom-in-95 data-[collapsed]:animate-out data-[collapsed]:fade-out data-[collapsed]:zoom-out-95 ${props.class ?? ''}`}
      >
        {props.children}
      </Dialog.Content>
    </Dialog.Portal>
  );
};

export const DialogHeader: Component<{ class?: string; children: JSX.Element }> = (props) => {
  return (
    <div class={`mb-4 flex flex-col gap-1.5 ${props.class ?? ''}`}>
      {props.children}
    </div>
  );
};

export const DialogTitle: Component<{ class?: string; children: JSX.Element }> = (props) => {
  return (
    <Dialog.Label class={`text-lg font-semibold text-gray-900 dark:text-gray-100 ${props.class ?? ''}`}>
      {props.children}
    </Dialog.Label>
  );
};

export const DialogDescription: Component<{ class?: string; children: JSX.Element }> = (props) => {
  return (
    <Dialog.Description class={`text-sm text-gray-500 dark:text-gray-400 ${props.class ?? ''}`}>
      {props.children}
    </Dialog.Description>
  );
};

export const DialogFooter: Component<{ class?: string; children: JSX.Element }> = (props) => {
  return (
    <div class={`mt-6 flex justify-end gap-3 ${props.class ?? ''}`}>
      {props.children}
    </div>
  );
};
