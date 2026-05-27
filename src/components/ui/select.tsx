import { Select as KobalteSelect } from '@kobalte/core/select';
import { type Component, Show } from 'solid-js';
import { ChevronDown, Check } from 'lucide-solid';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  label?: string;
  ariaLabel?: string;
  class?: string;
}

export const Select: Component<SelectProps> = (props) => {
  return (
    <div class="flex w-full min-w-0 flex-col gap-1.5">
      <Show when={props.label}>
        <label class="text-sm font-medium text-muted-foreground">
          {props.label}
        </label>
      </Show>
      <KobalteSelect<SelectOption>
        options={props.options}
        optionValue="value"
        optionTextValue="label"
        value={props.options.find((o) => o.value === props.value)}
        onChange={(option) => {
          if (option) {
            props.onChange?.(option.value);
          }
        }}
        disabled={props.disabled}
        placeholder={props.placeholder ?? 'Pilih...'}
        itemComponent={(itemProps) => (
          <KobalteSelect.Item
            item={itemProps.item}
            class="relative flex cursor-pointer items-center rounded-[0.75rem] px-8 py-2.5 text-sm text-[#2C1B12] outline-none transition-colors hover:bg-[#FFF0E2] data-[highlighted]:bg-[#FFF0E2] dark:text-[#FFF1E6] dark:hover:bg-white/[0.08] dark:data-[highlighted]:bg-white/[0.08]"
          >
            <KobalteSelect.ItemIndicator class="absolute left-2">
              <Check class="h-4 w-4" />
            </KobalteSelect.ItemIndicator>
            <KobalteSelect.ItemLabel>{itemProps.item.rawValue.label}</KobalteSelect.ItemLabel>
          </KobalteSelect.Item>
        )}
      >
        <KobalteSelect.Trigger
          aria-label={props.ariaLabel ?? props.label ?? props.placeholder ?? 'Pilih opsi'}
          class={`inline-flex min-h-11 w-full min-w-0 items-center justify-between gap-3 rounded-[0.95rem] border border-[#EBC7A8]/80 bg-white/74 px-3.5 py-2.5 text-left text-sm font-medium text-[#2C1B12] shadow-[0_12px_32px_-28px_rgba(92,44,12,0.7)] backdrop-blur transition-[border-color,box-shadow,background-color] hover:border-[#D9874A]/75 hover:bg-[#FFF8F0] focus:outline-none focus:ring-2 focus:ring-[#C96B2C]/35 focus:ring-offset-2 focus:ring-offset-[#FFF8F0] disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.06] dark:text-[#FFF1E6] dark:hover:border-[#F6C39C]/45 dark:hover:bg-white/[0.09] dark:focus:ring-[#F6C39C]/35 dark:focus:ring-offset-[#1F1611] ${props.class ?? ''}`}
        >
          <KobalteSelect.Value<SelectOption>>
            {(state) => state.selectedOption()?.label ?? props.placeholder ?? 'Pilih...'}
          </KobalteSelect.Value>
          <KobalteSelect.Icon>
            <ChevronDown class="h-4 w-4 text-[#9A4E1E] dark:text-[#F6C39C]" />
          </KobalteSelect.Icon>
        </KobalteSelect.Trigger>
        <KobalteSelect.Portal>
          <KobalteSelect.Content class="z-50 min-w-[var(--kb-select-trigger-width)] overflow-hidden rounded-[1rem] border border-[#EBC7A8]/90 bg-[#FFFCF8]/96 text-[#2C1B12] shadow-[0_24px_60px_-32px_rgba(36,24,16,0.78)] backdrop-blur-xl dark:border-white/10 dark:bg-[#1F1611]/96 dark:text-[#FFF1E6]">
            <KobalteSelect.Listbox class="max-h-60 overflow-y-auto p-1" />
          </KobalteSelect.Content>
        </KobalteSelect.Portal>
      </KobalteSelect>
    </div>
  );
};
