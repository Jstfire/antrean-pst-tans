import Dialog from 'corvu/dialog';
import { type ParentComponent, type Component, type JSX } from 'solid-js';

export const DialogRoot = Dialog;
export const DialogTrigger = Dialog.Trigger;
export const DialogClose = Dialog.Close;

export const DialogContent: ParentComponent<{ class?: string }> = (props) => {
  return (
    <Dialog.Portal>
      <Dialog.Overlay class="fixed inset-0 z-50 bg-[#1B130D]/65 backdrop-blur-[1.5px] data-[expanded]:animate-in data-[expanded]:fade-in data-[collapsed]:animate-out data-[collapsed]:fade-out" />
      <Dialog.Content
        class={`fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-md border border-input/90 bg-card text-card-foreground p-4 shadow-[0_18px_40px_-24px_rgba(36,24,16,0.55)] data-[expanded]:animate-in data-[expanded]:fade-in data-[expanded]:zoom-in-95 data-[collapsed]:animate-out data-[collapsed]:fade-out data-[collapsed]:zoom-out-95 sm:p-6 ${props.class ?? ''}`}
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
    <Dialog.Label class={`text-lg font-semibold text-foreground ${props.class ?? ''}`}>
      {props.children}
    </Dialog.Label>
  );
};

export const DialogDescription: Component<{ class?: string; children: JSX.Element }> = (props) => {
  return (
    <Dialog.Description class={`text-sm text-muted-foreground ${props.class ?? ''}`}>
      {props.children}
    </Dialog.Description>
  );
};

export const DialogFooter: Component<{ class?: string; children: JSX.Element }> = (props) => {
  return (
    <div class={`mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3 ${props.class ?? ''}`}>
      {props.children}
    </div>
  );
};
