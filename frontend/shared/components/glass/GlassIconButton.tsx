import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children?: ReactNode
}

function GlassIconButton({ className = '', children, type = 'button', ...rest }: Props) {
  return (
    <button type={type} className={`glass-icon-button ${className}`.trim()} {...rest}>
      {children}
    </button>
  )
}

export default GlassIconButton
