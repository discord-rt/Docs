import type { ReactNode } from "react";

/** Each `Step` starts with a heading, so it is in the list of the page's sections too. */
export function Steps({ children }: { children: ReactNode }) {
  return <ol className="my-10 flex max-w-none! list-none! flex-col gap-12 pl-0! [counter-reset:step]">{children}</ol>;
}

export function Step({ children }: { children: ReactNode }) {
  return (
    <li className="relative m-0! pl-12! [counter-increment:step] before:absolute before:left-0 before:top-[-0.1rem] before:flex before:size-8 before:items-center before:justify-center before:rounded-full before:bg-coral before:font-bold before:text-aubergine before:content-[counter(step)] sm:pl-14! [&>h2:first-child]:mt-0 [&>h2]:text-[1.375rem]">
      {children}
    </li>
  );
}
