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
            class="relative flex cursor-pointer items-center rounded px-8 py-2 text-sm text-foreground outline-none hover:bg-muted data-[highlighted]:bg-muted"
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
          class={`inline-flex min-h-10 w-full min-w-0 items-center justify-between rounded-md border border-input bg-background px-3 py-2.5 text-left text-sm text-foreground transition-[border-color,box-shadow,background-color] focus:outline-none focus:ring-2 focus:ring-[#C96B2C]/35 focus:ring-offset-2 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${props.class ?? ''}`}
        >
          <KobalteSelect.Value<SelectOption>>
            {(state) => state.selectedOption()?.label ?? props.placeholder ?? 'Pilih...'}
          </KobalteSelect.Value>
          <KobalteSelect.Icon>
            <ChevronDown class="h-4 w-4 text-muted-foreground" />
          </KobalteSelect.Icon>
        </KobalteSelect.Trigger>
        <KobalteSelect.Portal>
          <KobalteSelect.Content class="z-50 min-w-[var(--kb-select-trigger-width)] overflow-hidden rounded-md border border-input/90 bg-popover text-popover-foreground shadow-[0_12px_28px_-18px_rgba(36,24,16,0.5)]">
            <KobalteSelect.Listbox class="max-h-60 overflow-y-auto p-1" />
          </KobalteSelect.Content>
        </KobalteSelect.Portal>
      </KobalteSelect>
    </div>
  );
};
