import { splitProps, type JSX, type Component } from 'solid-js';
import { cn } from '~/lib/utils';

interface SkeletonProps extends JSX.HTMLAttributes<HTMLDivElement> {}

const Skeleton: Component<SkeletonProps> = (props) => {
  const [local, others] = splitProps(props, ['class']);
  return (
    <div
      class={cn(
        'animate-pulse rounded-md bg-gray-200 dark:bg-gray-700',
        local.class
      )}
      {...others}
    />
  );
};

export { Skeleton };
