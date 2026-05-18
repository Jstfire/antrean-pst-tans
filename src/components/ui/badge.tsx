import { cva, type VariantProps } from 'class-variance-authority';
import { splitProps, type JSX, type Component } from 'solid-js';
import { cn } from '~/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-blue-600 text-white dark:bg-blue-500',
        secondary:
          'border-transparent bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-100',
        destructive:
          'border-transparent bg-red-600 text-white dark:bg-red-500',
        outline:
          'border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends JSX.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

const Badge: Component<BadgeProps> = (props) => {
  const [local, others] = splitProps(props, ['variant', 'class', 'children']);
  return (
    <div class={cn(badgeVariants({ variant: local.variant }), local.class)} {...others}>
      {local.children}
    </div>
  );
};

export { Badge, badgeVariants };
