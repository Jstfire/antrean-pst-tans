import { Title } from '@solidjs/meta';
import { RouteSectionProps, useNavigate } from '@solidjs/router';
import { createEffect, Show } from 'solid-js';
import { DashboardLayout } from '~/components/layout/dashboard-layout';
import { APP_SHORT } from '~/lib/constants';
import { useAuth } from '~/lib/auth-context';

export default function DashboardRoute(props: RouteSectionProps) {
  const auth = useAuth();
  const navigate = useNavigate();

  createEffect(() => {
    if (auth.isLoading) return;
    if (!auth.isAuthenticated) {
      navigate('/', { replace: true });
    }
  });

  return (
    <>
      <Title>Dashboard - {APP_SHORT}</Title>
      <Show
        when={!auth.isLoading && auth.isAuthenticated}
        fallback={<div class="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">Memverifikasi sesi...</div>}
      >
        <DashboardLayout>
          {props.children}
        </DashboardLayout>
      </Show>
    </>
  );
}
