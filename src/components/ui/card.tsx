import { splitProps, type JSX, type Component } from 'solid-js';
import { cn } from '~/lib/utils';

interface CardProps extends JSX.HTMLAttributes<HTMLDivElement> {}

const Card: Component<CardProps> = (props) => {
  const [local, others] = splitProps(props, ['class', 'children']);
  return (
    <div
      class={cn(
        'rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800',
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
    <div class={cn('flex flex-col space-y-1.5 p-6', local.class)} {...others}>
      {local.children}
    </div>
  );
};

const CardTitle: Component<JSX.HTMLAttributes<HTMLHeadingElement>> = (props) => {
  const [local, others] = splitProps(props, ['class', 'children']);
  return (
    <h3
      class={cn('text-2xl font-semibold leading-none tracking-tight text-gray-900 dark:text-gray-100', local.class)}
      {...others}
    >
      {local.children}
    </h3>
  );
};

const CardDescription: Component<JSX.HTMLAttributes<HTMLParagraphElement>> = (props) => {
  const [local, others] = splitProps(props, ['class', 'children']);
  return (
    <p class={cn('text-sm text-gray-500 dark:text-gray-400', local.class)} {...others}>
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
