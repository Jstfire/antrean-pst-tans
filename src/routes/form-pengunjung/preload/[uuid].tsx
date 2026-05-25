import { useNavigate, useParams } from '@solidjs/router';
import { onMount } from 'solid-js';

export default function VisitorFormPreloadUuidPage() {
  const navigate = useNavigate();
  const params = useParams<{ uuid: string }>();

  onMount(() => {
    const uuid = String(params.uuid ?? '').trim();
    navigate(uuid ? `/form-pengunjung/preload?uuid=${encodeURIComponent(uuid)}` : '/', { replace: true });
  });

  return null;
}
