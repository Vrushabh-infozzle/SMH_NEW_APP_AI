import * as Lucide from 'lucide-react-native';
import type { LucideProps } from 'lucide-react-native';
import type { ComponentType } from 'react';

/** Name-based Lucide icon (data-driven). Falls back to null for unknown names. */
export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = (Lucide as unknown as Record<string, ComponentType<LucideProps>>)[name];
  return Cmp ? <Cmp {...props} /> : null;
}
