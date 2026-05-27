import {
  createSolidTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
  type VisibilityState,
  type RowSelectionState,
} from '@tanstack/solid-table';
import { createSignal, For, Show } from 'solid-js';
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight, Columns, Search } from 'lucide-solid';
import { Select } from '~/components/ui/select';

export interface DataTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  searchPlaceholder?: string;
  enableSearch?: boolean;
  enableFilters?: boolean;
  enablePagination?: boolean;
  enableRowSelection?: boolean;
  enableColumnVisibility?: boolean;
  enableSorting?: boolean;
  loading?: boolean;
  emptyMessage?: string;
}

export function DataTable<TData>(props: DataTableProps<TData>) {
  const [sorting, setSorting] = createSignal<SortingState>([]);
  const [columnFilters, setColumnFilters] = createSignal<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = createSignal<VisibilityState>({});
  const [rowSelection, setRowSelection] = createSignal<RowSelectionState>({});
  const [globalFilter, setGlobalFilter] = createSignal('');
  const [showColumnVisibility, setShowColumnVisibility] = createSignal(false);

  const table = createSolidTable<TData>({
    get data() {
      return props.data;
    },
    get columns() {
      return props.columns;
    },
    state: {
      get sorting() {
        return sorting();
      },
      get columnFilters() {
        return columnFilters();
      },
      get columnVisibility() {
        return columnVisibility();
      },
      get rowSelection() {
        return rowSelection();
      },
      get globalFilter() {
        return globalFilter();
      },
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: props.enablePagination ? getPaginationRowModel() : undefined,
    getSortedRowModel: props.enableSorting ? getSortedRowModel() : undefined,
    enableRowSelection: props.enableRowSelection ?? false,
    enableSorting: props.enableSorting ?? true,
  });

  return (
    <div class="w-full space-y-4">
      {/* Toolbar */}
      <div class="grid gap-3 sm:flex sm:flex-wrap sm:items-center">
        <Show when={props.enableSearch !== false}>
          <div class="relative w-full min-w-0 sm:min-w-[200px] sm:flex-1">
            <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/80" />
            <input
              type="text"
              aria-label={props.searchPlaceholder ?? 'Cari data'}
              placeholder={props.searchPlaceholder ?? 'Cari...'}
              value={globalFilter()}
              onInput={(e) => setGlobalFilter(e.currentTarget.value)}
              class="w-full rounded-md border border-input bg-background py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:ring-2 focus:ring-[#C96B2C]/30 focus:ring-offset-1 focus:ring-offset-background"
            />
          </div>
        </Show>

        <Show when={props.enableColumnVisibility}>
          <div class="relative w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setShowColumnVisibility(!showColumnVisibility())}
              class="inline-flex w-full items-center justify-center gap-2 rounded-md border border-input bg-card px-3 py-2 text-sm font-medium text-muted-foreground transition-[background-color,color,border-color] hover:border-input/80 hover:bg-muted/70 hover:text-foreground sm:w-auto"
            >
              <Columns class="h-4 w-4" />
              Kolom
            </button>
            <Show when={showColumnVisibility()}>
              <div class="absolute right-0 top-full z-10 mt-1 w-full rounded-md border border-input/90 bg-card p-2 text-card-foreground shadow-[0_12px_28px_-18px_rgba(36,24,16,0.5)] sm:w-48 sm:min-w-48">
                <For each={table.getAllLeafColumns()}>
                  {(column) => (
                    <Show when={column.getCanHide()}>
                      <label class="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-muted">
                        <input
                          type="checkbox"
                          checked={column.getIsVisible()}
                          onChange={column.getToggleVisibilityHandler()}
                          class="h-4 w-4 rounded border-[#C96B2C] bg-white text-[#C96B2C] checked:bg-[#C96B2C] checked:border-[#C96B2C] focus:ring-2 focus:ring-[#C96B2C]/30 focus:ring-offset-1 dark:border-[#D9874A] dark:bg-white/[0.06] dark:checked:bg-[#D9874A] dark:checked:border-[#D9874A]"
                        />
                        <span class="text-muted-foreground">
                          {typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id}
                        </span>
                      </label>
                    </Show>
                  )}
                </For>
              </div>
            </Show>
          </div>
        </Show>
      </div>

      {/* Table */}
      <div class="w-full overflow-x-auto rounded-[1.15rem] border border-white/70 bg-white/78 shadow-[0_20px_70px_-54px_rgba(92,44,12,0.78)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.055]">
        <table class="w-full min-w-full table-auto text-left text-sm">
          <thead class="border-b border-[#EBC7A8]/70 bg-[#FFF4EA]/80 dark:border-white/10 dark:bg-white/[0.06]">
            <For each={table.getHeaderGroups()}>
              {(headerGroup) => (
                <>
                <tr>
                  <For each={headerGroup.headers}>
                    {(header) => (
                      <th
                        class="px-3 py-3 text-[0.78rem] font-semibold tracking-[0.01em] text-muted-foreground sm:px-5 sm:first:pl-6 sm:last:pr-6"
                        colSpan={header.colSpan}
                      >
                        <Show
                          when={!header.isPlaceholder}
                          fallback={null}
                        >
                          <Show
                            when={header.column.getCanSort() && props.enableSorting !== false}
                            fallback={
                              <span>
                                {flexRender(header.column.columnDef.header, header.getContext())}
                              </span>
                            }
                          >
                            <button
                              type="button"
                              class="inline-flex items-center gap-1 hover:text-foreground"
                              onClick={header.column.getToggleSortingHandler()}
                              aria-label={
                                typeof header.column.columnDef.header === 'string'
                                  ? `Urutkan ${header.column.columnDef.header}`
                                  : `Urutkan ${header.column.id}`
                              }
                            >
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              <Show when={header.column.getIsSorted() === 'asc'}>
                                <ArrowUp class="h-3.5 w-3.5" />
                              </Show>
                              <Show when={header.column.getIsSorted() === 'desc'}>
                                <ArrowDown class="h-3.5 w-3.5" />
                              </Show>
                              <Show when={!header.column.getIsSorted()}>
                                <ArrowUpDown class="h-3.5 w-3.5 opacity-50" />
                              </Show>
                            </button>
                          </Show>
                        </Show>
                      </th>
                    )}
                  </For>
                </tr>
                <Show when={props.enableFilters === true}>
                  <tr class="border-t border-[#EBC7A8]/40 bg-white/45 dark:border-white/10 dark:bg-white/[0.025]">
                    <For each={headerGroup.headers}>
                      {(header) => (
                          <th class="px-3 pb-3 pt-0 sm:px-5 sm:first:pl-6 sm:last:pr-6">
                          <Show when={!header.isPlaceholder && header.column.getCanFilter()}>
                            <input
                              type="text"
                              aria-label={`Filter ${typeof header.column.columnDef.header === 'string' ? header.column.columnDef.header : header.column.id}`}
                              value={(header.column.getFilterValue() ?? '') as string}
                              onInput={(e) => header.column.setFilterValue(e.currentTarget.value)}
                              placeholder="Filter..."
                              class="w-full rounded-md border border-[#EBC7A8]/80 bg-white/72 px-2.5 py-1.5 text-xs font-normal text-[#3C2517] placeholder:text-[#A0806A] focus:outline-none focus:ring-2 focus:ring-blue-600/50 dark:focus:ring-blue-400/50 dark:border-white/10 dark:bg-white/[0.06] dark:text-[#FFF1E6] dark:placeholder:text-[#B08E78]"
                            />
                          </Show>
                        </th>
                      )}
                    </For>
                  </tr>
                </Show>
                </>
              )}
            </For>
          </thead>
          <tbody class="divide-y divide-border">
            <Show
              when={!props.loading}
              fallback={
                <For each={Array.from({ length: 5 })}>
                  {() => (
                    <tr>
                      <For each={table.getVisibleFlatColumns()}>
                        {() => (
                          <td class="px-4 py-3">
                            <div class="h-4 w-full animate-pulse rounded bg-muted" />
                          </td>
                        )}
                      </For>
                    </tr>
                  )}
                </For>
              }
            >
              <Show
                when={table.getRowModel().rows.length > 0}
                fallback={
                  <tr>
                    <td
                      colSpan={table.getVisibleFlatColumns().length}
                      class="px-4 py-8 text-center text-muted-foreground"
                    >
                      {props.emptyMessage ?? 'Tidak ada data'}
                    </td>
                  </tr>
                }
              >
                <For each={table.getRowModel().rows}>
                  {(row) => (
                    <tr class="transition-colors hover:bg-[#FFF4EA]/70 dark:hover:bg-white/[0.045]">
                      <For each={row.getVisibleCells()}>
                        {(cell) => (
                          <td class="px-3 py-3 text-muted-foreground sm:px-5 sm:first:pl-6 sm:last:pr-6">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        )}
                      </For>
                    </tr>
                  )}
                </For>
              </Show>
            </Show>
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Show when={props.enablePagination !== false}>
        <div class="grid gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
          <div class="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span class="rounded-md border border-[#EBC7A8]/60 bg-white/55 px-2.5 py-1 text-xs font-semibold text-[#3C2517] dark:border-white/10 dark:bg-white/[0.045] dark:text-[#FFF1E6]">
              {props.enableRowSelection ? `${table.getFilteredSelectedRowModel().rows.length} dipilih` : `${table.getCoreRowModel().rows.length} baris`}
            </span>
            <span class="rounded-md border border-[#EBC7A8]/60 bg-white/55 px-2.5 py-1 text-xs font-semibold text-[#3C2517] dark:border-white/10 dark:bg-white/[0.045] dark:text-[#FFF1E6]">
              {globalFilter() || columnFilters().length > 0 ? `${table.getFilteredRowModel().rows.length} cocok` : 'Semua baris'}
            </span>
          </div>
          <div class="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-end">
            <div class="col-span-2 w-full sm:col-span-1 sm:w-[128px]">
              <Select
                options={[
                  { value: '10', label: '10 / halaman' },
                  { value: '20', label: '20 / halaman' },
                  { value: '50', label: '50 / halaman' },
                  { value: '100', label: '100 / halaman' },
                ]}
                value={String(table.getState().pagination.pageSize)}
                onChange={(v) => table.setPageSize(Number(v))}
                class="w-full"
                ariaLabel="Baris per halaman"
              />
            </div>
            <span class="text-sm text-muted-foreground sm:whitespace-nowrap">
              Halaman {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
            </span>
            <button
              type="button"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              class="inline-flex items-center justify-center rounded-md border border-input bg-card text-card-foreground p-1.5 text-muted-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus:ring-blue-400"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft class="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              class="inline-flex items-center justify-center rounded-md border border-input bg-card text-card-foreground p-1.5 text-muted-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus:ring-blue-400"
              aria-label="Halaman selanjutnya"
            >
              <ChevronRight class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </Show>
    </div>
  );
}
