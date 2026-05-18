import { Select as KobalteSelect } from '@kobalte/core/select';
import { type Component, For, Show } from 'solid-js';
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
  class?: string;
}

export const Select: Component<SelectProps> = (props) => {
  return (
    <div class="flex flex-col gap-1.5">
      <Show when={props.label}>
        <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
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
            class="relative flex cursor-pointer items-center rounded px-8 py-2 text-sm text-gray-700 outline-none hover:bg-blue-50 data-[highlighted]:bg-blue-50 dark:text-gray-200 dark:hover:bg-gray-700 dark:data-[highlighted]:bg-gray-700"
          >
            <KobalteSelect.ItemIndicator class="absolute left-2">
              <Check class="h-4 w-4" />
            </KobalteSelect.ItemIndicator>
            <KobalteSelect.ItemLabel>{itemProps.item.rawValue.label}</KobalteSelect.ItemLabel>
          </KobalteSelect.Item>
        )}
      >
        <KobalteSelect.Trigger
          class={`inline-flex w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 ${props.class ?? ''}`}
        >
          <KobalteSelect.Value<SelectOption>>
            {(state) => state.selectedOption().label}
          </KobalteSelect.Value>
          <KobalteSelect.Icon>
            <ChevronDown class="h-4 w-4 text-gray-500" />
          </KobalteSelect.Icon>
        </KobalteSelect.Trigger>
        <KobalteSelect.Portal>
          <KobalteSelect.Content class="z-50 overflow-hidden rounded-md border border-gray-200 bg-white shadow-md dark:border-gray-700 dark:bg-gray-800">
            <KobalteSelect.Listbox class="max-h-60 overflow-y-auto p-1" />
          </KobalteSelect.Content>
        </KobalteSelect.Portal>
      </KobalteSelect>
    </div>
  );
};
