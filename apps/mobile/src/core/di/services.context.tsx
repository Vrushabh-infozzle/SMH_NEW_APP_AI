import { createContext, useContext, useRef, type ReactNode } from 'react';
import { buildContainer, type Services } from './container';

const ServicesContext = createContext<Services | null>(null);

export function ServicesProvider({ children }: { children: ReactNode }) {
  const ref = useRef<Services | null>(null);
  if (ref.current === null) ref.current = buildContainer();
  return <ServicesContext.Provider value={ref.current}>{children}</ServicesContext.Provider>;
}

export function useServices(): Services {
  const ctx = useContext(ServicesContext);
  if (!ctx) throw new Error('useServices must be used within <ServicesProvider>');
  return ctx;
}
