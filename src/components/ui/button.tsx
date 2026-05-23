import { cva, type VariantProps } from 'class-variance-authority';
import { splitProps, type JSX, type Component } from 'solid-js';
import { cn } from '~/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-semibold tracking-[-0.005em] transition-[background-color,color,border-color,box-shadow,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C96B2C]/35 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45 disabled:saturate-50 disabled:shadow-none active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-r from-[#B85620] via-[#D56F2D] to-[#F39A45] text-white shadow-[0_14px_28px_-18px_rgba(184,86,32,0.8)] hover:shadow-[0_18px_32px_-20px_rgba(184,86,32,0.95)] dark:from-[#F0A15F] dark:via-[#E58C47] dark:to-[#C96B2C] dark:text-[#20120B]',
        destructive:
          'bg-red-600 text-white shadow-[0_14px_28px_-18px_rgba(220,38,38,0.8)] hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600',
        outline:
          'border border-[#E5CBB5] bg-white/62 text-[#5D3421] shadow-[0_10px_24px_-20px_rgba(92,44,12,0.55)] backdrop-blur hover:border-[#DFA976] hover:bg-[#FFF5ED] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#F6D6BD] dark:hover:bg-white/[0.08]',
        secondary:
          'bg-[#FFE1C8] text-[#63351E] hover:bg-[#FFD2AD] dark:bg-[#392319] dark:text-[#F6D6BD] dark:hover:bg-[#493020]',
        ghost:
          'text-[#70402A] hover:bg-[#FFE9D6] dark:text-[#F4C9A7] dark:hover:bg-white/[0.07]',
        link: 'text-[#B85D22] underline-offset-4 hover:underline dark:text-[#F0A96D]',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends JSX.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button: Component<ButtonProps> = (props) => {
  const [local, others] = splitProps(props, ['variant', 'size', 'class', 'children']);

  return (
    <button
      class={cn(buttonVariants({ variant: local.variant, size: local.size }), local.class)}
      {...others}
    >
      {local.children}
    </button>
  );
};

export { Button, buttonVariants };
