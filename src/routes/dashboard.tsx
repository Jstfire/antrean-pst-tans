import { Title } from '@solidjs/meta';
import { RouteSectionProps } from '@solidjs/router';
import { DashboardLayout } from '~/components/layout/dashboard-layout';

export default function DashboardRoute(props: RouteSectionProps) {
  return (
    <>
      <Title>Dashboard - Antrean PST</Title>
      <DashboardLayout>
        {props.children}
      </DashboardLayout>
    </>
  );
}
