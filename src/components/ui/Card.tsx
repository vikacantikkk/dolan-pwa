import type { HTMLAttributes, ReactNode } from 'react'
export function Card({ children, className = '', ...props }: HTMLAttributes<HTMLElement> & { children: ReactNode }) {
  return <section className={`settings-card ${className}`} {...props}>{children}</section>
}
