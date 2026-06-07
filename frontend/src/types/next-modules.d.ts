declare module 'next' {
  interface Metadata {
    title?: string;
    description?: string;
    [key: string]: unknown;
  }
  export type { Metadata };
}

declare module 'next/link' {
  import type { AnchorHTMLAttributes, ReactNode } from 'react';
  interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
    href: string | { pathname: string; query?: Record<string, string> };
    replace?: boolean;
    prefetch?: boolean;
    children?: ReactNode;
  }
  const Link: (props: LinkProps) => JSX.Element;
  export default Link;
}

declare module 'next/navigation' {
  export function useRouter(): {
    push: (href: string) => void;
    replace: (href: string) => void;
    back: () => void;
    forward: () => void;
    refresh: () => void;
  };
  export function useParams<T extends Record<string, string>>(): T;
  export function usePathname(): string;
  export function useSearchParams(): URLSearchParams;
  export function redirect(url: string): never;
  export function notFound(): never;
}

declare module 'next/image' {
  import type { ImgHTMLAttributes } from 'react';
  interface ImageProps extends ImgHTMLAttributes<HTMLImageElement> {
    src: string;
    width?: number;
    height?: number;
    fill?: boolean;
    priority?: boolean;
    alt: string;
  }
  const Image: (props: ImageProps) => JSX.Element;
  export default Image;
}

// The generated .next/types route validators import from these internal entry
// points; without @types/next they need ambient declarations to type-check.
declare module 'next/types.js';
declare module 'next/types';
declare module 'next/dist/lib/metadata/types/metadata-interface.js';

declare module 'next/font/google' {
  interface FontResult {
    className: string;
    variable: string;
    style: { fontFamily: string };
  }
  interface FontOptions {
    subsets?: string[];
    weight?: string | string[];
    variable?: string;
    display?: string;
  }
  export function Geist(options?: FontOptions): FontResult;
  export function Geist_Mono(options?: FontOptions): FontResult;
  export function Inter(options?: FontOptions): FontResult;
  export function Roboto(options?: FontOptions): FontResult;
}
