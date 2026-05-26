import { splitProps, type JSX, type Component } from 'solid-js';
import { cn } from '~/lib/utils';

type CardProps = JSX.HTMLAttributes<HTMLDivElement>;

const Card: Component<CardProps> = (props) => {
  const [local, others] = splitProps(props, ['class', 'children']);
  return (
    <div
      class={cn(
        'rounded-[1.35rem] border border-white/70 bg-white/78 text-card-foreground shadow-[0_20px_55px_-38px_rgba(92,44,12,0.62)] ring-1 ring-black/[0.025] backdrop-blur-xl transition-[border-color,box-shadow,transform] dark:border-white/10 dark:bg-[#241914]/82 dark:shadow-[0_22px_60px_-42px_rgba(0,0,0,0.9)]',
        local.class
      )}
      {...others}
    >
      {local.children}
    </div>
  );
};

const CardHeader: Component<CardProps> = (props) => {
  const [local, others] = splitProps(props, ['class', 'children']);
  return (
    <div class={cn('flex flex-col space-y-1.5 p-5 sm:p-6', local.class)} {...others}>
      {local.children}
    </div>
  );
};

const CardTitle: Component<JSX.HTMLAttributes<HTMLHeadingElement>> = (props) => {
  const [local, others] = splitProps(props, ['class', 'children']);
  return (
    <h3
      class={cn('text-lg font-semibold leading-snug text-foreground sm:text-[1.15rem]', local.class)}
      {...others}
    >
      {local.children}
    </h3>
  );
};

const CardDescription: Component<JSX.HTMLAttributes<HTMLParagraphElement>> = (props) => {
  const [local, others] = splitProps(props, ['class', 'children']);
  return (
    <p class={cn('text-sm text-muted-foreground', local.class)} {...others}>
      {local.children}
    </p>
  );
};

const CardContent: Component<CardProps> = (props) => {
  const [local, others] = splitProps(props, ['class', 'children']);
  return (
    <div class={cn('p-4 pt-0 sm:p-6 sm:pt-0', local.class)} {...others}>
      {local.children}
    </div>
  );
};

const CardFooter: Component<CardProps> = (props) => {
  const [local, others] = splitProps(props, ['class', 'children']);
  return (
    <div class={cn('flex items-center p-4 pt-0 sm:p-6 sm:pt-0', local.class)} {...others}>
      {local.children}
    </div>
  );
};

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
