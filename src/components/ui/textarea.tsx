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
          class="text-sm font-medium text-gray-700 dark:text-gray-300"
          for={rest.id}
        >
          {local.label}
        </label>
      </Show>
      <textarea
        class={`min-h-[80px] rounded-md border px-3 py-2 text-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 ${
          local.error
            ? 'border-red-500 focus:ring-red-500'
            : 'border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100'
        } ${local.class ?? ''}`}
        {...rest}
      />
      <Show when={local.error}>
        <p class="text-xs text-red-500">{local.error}</p>
      </Show>
      <Show when={local.helperText && !local.error}>
        <p class="text-xs text-gray-500 dark:text-gray-400">{local.helperText}</p>
      </Show>
    </div>
  );
}
