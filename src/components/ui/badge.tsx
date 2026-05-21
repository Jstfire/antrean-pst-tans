import { cva, type VariantProps } from 'class-variance-authority';
import { splitProps, type JSX, type Component } from 'solid-js';
import { cn } from '~/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-[#C96B2C] text-white dark:bg-[#E08A4E] dark:text-[#23160E]',
        secondary:
          'border-transparent bg-muted text-foreground',
        destructive:
          'border-transparent bg-red-600 text-white dark:bg-red-500',
        outline:
          'border-input text-muted-foreground',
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
