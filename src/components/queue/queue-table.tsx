import { type Component } from 'solid-js';
import { type ColumnDef } from '@tanstack/solid-table';
import { DataTable } from '~/components/ui/data-table';
import { ServeButton, CompleteButton, CancelButton } from '~/components/queue/queue-actions';
import type { QueueItem, QueueStatus } from '~/server/api/queue';
import { format } from 'date-fns';

interface QueueTableProps {
  data: QueueItem[];
  loading?: boolean;
  onServe: (queueId: string) => Promise<void>;
  onComplete: (queueId: string) => Promise<void>;
  onCancel: (queueId: string, reason?: string) => Promise<void>;
}

const statusConfig: Record<QueueStatus, { label: string; class: string }> = {
  WAITING: {
    label: 'Menunggu',
    class: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  },
  SERVING: {
    label: 'Dilayani',
    class: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  },
  COMPLETED: {
    label: 'Selesai',
    class: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  },
  CANCELED: {
    label: 'Dibatalkan',
    class: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  },
};

function formatDateTime(isoString: string | null): string {
  if (!isoString) return '-';
  return format(new Date(isoString), 'dd/MM/yyyy HH:mm');
}

function createColumns(
  onServe: (queueId: string) => Promise<void>,
  onComplete: (queueId: string) => Promise<void>,
  onCancel: (queueId: string, reason?: string) => Promise<void>,
): ColumnDef<QueueItem, unknown>[] {
  return [
    {
      accessorKey: 'queueNumber',
      header: 'No. Antrean',
      cell: (info) => {
        const value = info.getValue<number>();
        return <span class="font-semibold">{String(value).padStart(3, '0')}</span>;
      },
    },
    {
      accessorKey: 'visitorName',
      header: 'Nama Pengunjung',
    },
    {
      accessorKey: 'serviceName',
      header: 'Layanan',
    },
    {
      accessorKey: 'queueType',
      header: 'Tipe',
      cell: (info) => {
        const value = info.getValue<string>();
        return (
          <span class={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
            value === 'ONLINE'
              ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
          }`}>
            {value === 'ONLINE' ? 'Online' : 'Offline'}
          </span>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (info) => {
        const status = info.getValue<QueueStatus>();
        const config = statusConfig[status];
        return (
          <span class={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${config.class}`}>
            {config.label}
          </span>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Waktu Daftar',
      cell: (info) => formatDateTime(info.getValue<string>()),
    },
    {
      accessorKey: 'startTime',
      header: 'Waktu Mulai',
      cell: (info) => formatDateTime(info.getValue<string | null>()),
    },
    {
      accessorKey: 'endTime',
      header: 'Waktu Selesai',
      cell: (info) => formatDateTime(info.getValue<string | null>()),
    },
    {
      id: 'actions',
      header: 'Aksi',
      enableSorting: false,
      enableHiding: false,
      cell: (info) => {
        const queue = info.row.original;
        return (
          <div class="flex items-center gap-1.5">
            {queue.status === 'WAITING' && (
              <>
                <ServeButton queue={queue} onAction={onServe} />
                <CancelButton queue={queue} onAction={onCancel} />
              </>
            )}
            {queue.status === 'SERVING' && (
              <>
                <CompleteButton queue={queue} onAction={onComplete} />
                <CancelButton queue={queue} onAction={onCancel} />
              </>
            )}
          </div>
        );
      },
    },
  ];
}

export const QueueTable: Component<QueueTableProps> = (props) => {
  const columns = createColumns(props.onServe, props.onComplete, props.onCancel);

  return (
    <DataTable<QueueItem>
      data={props.data}
      columns={columns}
      loading={props.loading}
      enableSearch={true}
      enableFilters={true}
      enablePagination={true}
      enableRowSelection={false}
      enableColumnVisibility={true}
      enableSorting={true}
      searchPlaceholder="Cari antrean..."
      emptyMessage="Tidak ada data antrean"
    />
  );
};
