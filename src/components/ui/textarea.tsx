import { type JSX, splitProps, Show } from 'solid-js';

export interface TextareaProps extends JSX.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Textarea(props: TextareaProps) {
  const [local, rest] = splitProps(props, ['label', 'error', 'helperText', 'class']);

  return (
    <div class="flex flex-col gap-1.5">
      <Show when={local.label}>
        <label
          class="text-sm font-medium text-muted-foreground"
          for={rest.id}
        >
          {local.label}
        </label>
      </Show>
      <textarea
        class={`min-h-[80px] rounded-md border px-3 py-2 text-sm transition-colors placeholder:text-muted-foreground/80 focus:outline-none focus:ring-2 focus:ring-[#C96B2C]/30 focus:ring-offset-1 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${
          local.error
            ? 'border-red-500 focus:ring-red-500'
            : 'border-input bg-background text-foreground'
        } ${local.class ?? ''}`}
        {...rest}
      />
      <Show when={local.error}>
        <p class="text-xs text-red-500">{local.error}</p>
      </Show>
      <Show when={local.helperText && !local.error}>
        <p class="text-xs text-muted-foreground">{local.helperText}</p>
      </Show>
    </div>
  );
}
