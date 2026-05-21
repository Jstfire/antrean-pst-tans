import { Title } from '@solidjs/meta';
import { RouteSectionProps } from '@solidjs/router';
import { DashboardLayout } from '~/components/layout/dashboard-layout';
import { APP_SHORT } from '~/lib/constants';

export default function DashboardRoute(props: RouteSectionProps) {
  return (
    <>
      <Title>Dashboard - {APP_SHORT}</Title>
      <DashboardLayout>
        {props.children}
      </DashboardLayout>
    </>
  );
}
