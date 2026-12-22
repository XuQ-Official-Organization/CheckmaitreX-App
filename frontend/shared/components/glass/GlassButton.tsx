import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type GlassButtonVariant = 'default' | 'primary' | 'danger' | 'ghost'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: GlassButtonVariant
  children?: ReactNode
}

function GlassButton({
  variant = 'default',
  className = '',
  children,
  type = 'button',
  ...rest
}: Props) {
  const variantClass =
    variant === 'primary'
      ? 'glass-button-primary'
      : variant === 'danger'
        ? 'glass-button-danger'
        : variant === 'ghost'
          ? 'glass-button-ghost'
          : ''

  return (
    <button
      type={type}
      className={`glass-button ${variantClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  )
}

export default GlassButton
