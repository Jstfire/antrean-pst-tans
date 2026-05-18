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
  type Table,
} from '@tanstack/solid-table';
import { createSignal, For, Show, type Component } from 'solid-js';
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight, Columns, Search } from 'lucide-solid';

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
      <div class="flex flex-wrap items-center gap-3">
        <Show when={props.enableSearch !== false}>
          <div class="relative flex-1 min-w-[200px]">
            <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={props.searchPlaceholder ?? 'Cari...'}
              value={globalFilter()}
              onInput={(e) => setGlobalFilter(e.currentTarget.value)}
              class="w-full rounded-md border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>
        </Show>

        <Show when={props.enableColumnVisibility}>
          <div class="relative">
            <button
              type="button"
              onClick={() => setShowColumnVisibility(!showColumnVisibility())}
              class="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <Columns class="h-4 w-4" />
              Kolom
            </button>
            <Show when={showColumnVisibility()}>
              <div class="absolute right-0 top-full z-10 mt-1 w-48 rounded-md border border-gray-200 bg-white p-2 shadow-lg dark:border-gray-700 dark:bg-gray-800">
                <For each={table.getAllLeafColumns()}>
                  {(column) => (
                    <Show when={column.getCanHide()}>
                      <label class="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
                        <input
                          type="checkbox"
                          checked={column.getIsVisible()}
                          onChange={column.getToggleVisibilityHandler()}
                          class="rounded border-gray-300"
                        />
                        <span class="text-gray-700 dark:text-gray-300">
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
      <div class="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
            <For each={table.getHeaderGroups()}>
              {(headerGroup) => (
                <tr>
                  <For each={headerGroup.headers}>
                    {(header) => (
                      <th
                        class="px-4 py-3 text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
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
                              class="inline-flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-200"
                              onClick={header.column.getToggleSortingHandler()}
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
              )}
            </For>
          </thead>
          <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
            <Show
              when={!props.loading}
              fallback={
                <For each={Array.from({ length: 5 })}>
                  {() => (
                    <tr>
                      <For each={table.getVisibleFlatColumns()}>
                        {() => (
                          <td class="px-4 py-3">
                            <div class="h-4 w-full animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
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
                      class="px-4 py-8 text-center text-gray-500 dark:text-gray-400"
                    >
                      {props.emptyMessage ?? 'Tidak ada data'}
                    </td>
                  </tr>
                }
              >
                <For each={table.getRowModel().rows}>
                  {(row) => (
                    <tr class="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <For each={row.getVisibleCells()}>
                        {(cell) => (
                          <td class="px-4 py-3 text-gray-700 dark:text-gray-300">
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
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Show when={props.enableRowSelection}>
              <span>
                {table.getFilteredSelectedRowModel().rows.length} dari{' '}
                {table.getFilteredRowModel().rows.length} baris dipilih
              </span>
              <span class="text-gray-300 dark:text-gray-600">|</span>
            </Show>
            <span>
              Halaman {table.getState().pagination.pageIndex + 1} dari{' '}
              {table.getPageCount()}
            </span>
          </div>
          <div class="flex items-center gap-2">
            <select
              value={table.getState().pagination.pageSize}
              onChange={(e) => table.setPageSize(Number(e.currentTarget.value))}
              class="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            >
              <For each={[10, 20, 50, 100]}>
                {(size) => <option value={size}>{size} / halaman</option>}
              </For>
            </select>
            <button
              type="button"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              class="inline-flex items-center rounded-md border border-gray-300 bg-white p-1.5 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <ChevronLeft class="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              class="inline-flex items-center rounded-md border border-gray-300 bg-white p-1.5 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <ChevronRight class="h-4 w-4" />
            </button>
          </div>
        </div>
      </Show>
    </div>
  );
}
