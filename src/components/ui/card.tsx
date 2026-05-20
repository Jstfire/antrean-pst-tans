import { splitProps, type JSX, type Component } from 'solid-js';
import { cn } from '~/lib/utils';

interface CardProps extends JSX.HTMLAttributes<HTMLDivElement> {}

const Card: Component<CardProps> = (props) => {
  const [local, others] = splitProps(props, ['class', 'children']);
  return (
    <div
      class={cn(
        'rounded-md border border-input/90 bg-card text-card-foreground shadow-[0_8px_24px_-18px_rgba(36,24,16,0.45)]',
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
    <div class={cn('p-6 pt-0', local.class)} {...others}>
      {local.children}
    </div>
  );
};

const CardFooter: Component<CardProps> = (props) => {
  const [local, others] = splitProps(props, ['class', 'children']);
  return (
    <div class={cn('flex items-center p-6 pt-0', local.class)} {...others}>
      {local.children}
    </div>
  );
};

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
