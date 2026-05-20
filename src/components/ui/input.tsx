import { type JSX, splitProps, Show } from 'solid-js';

export interface InputProps extends JSX.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Input(props: InputProps) {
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
      <input
        class={`min-h-10 rounded-md border border-input bg-background px-3 py-2.5 text-sm text-foreground transition-[border-color,box-shadow,background-color] placeholder:text-muted-foreground/80 focus:outline-none focus:ring-2 focus:ring-[#C96B2C]/30 focus:ring-offset-1 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${
          local.error
            ? 'border-red-500 focus:ring-red-500/25'
            : ''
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
