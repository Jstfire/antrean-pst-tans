import { type Component, createSignal } from 'solid-js';
import { DialogRoot, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '~/components/ui/dialog';
import { Textarea } from '~/components/ui/textarea';
import type { QueueItem } from '~/server/api/queue';

interface ActionButtonProps {
  queue: QueueItem;
  onAction: (queueId: string, reason?: string) => Promise<void>;
}

export const ServeButton: Component<ActionButtonProps> = (props) => {
  const [loading, setLoading] = createSignal(false);

  const handleServe = async () => {
    setLoading(true);
    try {
      await props.onAction(props.queue.id);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogRoot>
      <DialogTrigger
        class="inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        disabled={loading()}
      >
        Layani
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Konfirmasi Layani Antrean</DialogTitle>
          <DialogDescription>
            Apakah Anda yakin ingin melayani antrean nomor {props.queue.queueNumber} ({props.queue.visitorName})?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">
            Batal
          </DialogClose>
          <button
            type="button"
            class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            disabled={loading()}
            onClick={handleServe}
          >
            {loading() ? 'Memproses...' : 'Ya, Layani'}
          </button>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
};

export const CompleteButton: Component<ActionButtonProps> = (props) => {
  const [loading, setLoading] = createSignal(false);

  const handleComplete = async () => {
    setLoading(true);
    try {
      await props.onAction(props.queue.id);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogRoot>
      <DialogTrigger
        class="inline-flex items-center rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
        disabled={loading()}
      >
        Selesai
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Konfirmasi Selesai</DialogTitle>
          <DialogDescription>
            Apakah Anda yakin ingin menyelesaikan layanan untuk antrean nomor {props.queue.queueNumber} ({props.queue.visitorName})?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">
            Batal
          </DialogClose>
          <button
            type="button"
            class="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
            disabled={loading()}
            onClick={handleComplete}
          >
            {loading() ? 'Memproses...' : 'Ya, Selesai'}
          </button>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
};

export const CancelButton: Component<ActionButtonProps> = (props) => {
  const [loading, setLoading] = createSignal(false);
  const [reason, setReason] = createSignal('');

  const handleCancel = async () => {
    setLoading(true);
    try {
      await props.onAction(props.queue.id, reason());
    } finally {
      setLoading(false);
      setReason('');
    }
  };

  return (
    <DialogRoot>
      <DialogTrigger
        class="inline-flex items-center rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
        disabled={loading()}
      >
        Batalkan
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Konfirmasi Batalkan Antrean</DialogTitle>
          <DialogDescription>
            Apakah Anda yakin ingin membatalkan antrean nomor {props.queue.queueNumber} ({props.queue.visitorName})?
          </DialogDescription>
        </DialogHeader>
        <div class="my-4">
          <Textarea
            label="Alasan Pembatalan"
            placeholder="Masukkan alasan pembatalan..."
            value={reason()}
            onInput={(e) => setReason(e.currentTarget.value)}
          />
        </div>
        <DialogFooter>
          <DialogClose class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">
            Kembali
          </DialogClose>
          <button
            type="button"
            class="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            disabled={loading()}
            onClick={handleCancel}
          >
            {loading() ? 'Memproses...' : 'Ya, Batalkan'}
          </button>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
};
