import React from 'react';

export const Button = ({
  children,
  variant = 'primary', // 'primary', 'secondary', 'accent', 'outline', 'minimal'
  size = 'md', // 'sm', 'md', 'lg'
  fullWidth = false,
  className = '',
  onClick,
  disabled = false,
  type = 'button',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium tracking-widest uppercase transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const variants = {
    primary: 'bg-brand-dark text-white border border-brand-dark hover:bg-white hover:text-black hover:border-black transition-colors duration-300',
    secondary: 'bg-brand-powder-blue-tint text-brand-dark border border-brand-powder-blue hover:bg-black hover:text-white hover:border-black transition-colors duration-300',
    // Shopping CTA (Add to Bag, Checkout, Pay): --hou-color-cta* tokens in brand-theme.css
    accent: 'bg-ui-cta text-ui-cta-text border border-ui-cta hover:bg-ui-cta-hover hover:text-ui-cta-hover-text hover:border-ui-cta-hover transition-colors duration-300',
    outline: 'bg-transparent text-brand-dark border border-brand-dark hover:bg-black hover:text-white hover:border-black transition-colors duration-300',
    outlineWhite: 'bg-transparent text-white border border-white hover:bg-white hover:text-black hover:border-white transition-colors duration-300',
    minimal: 'bg-transparent text-brand-dark hover:text-neutral-500 p-0 tracking-widest relative after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1px] after:bg-current',
  };

  const sizes = {
    sm: 'text-[10px] px-4 py-2 font-semibold',
    md: 'text-xs px-6 py-3 font-medium',
    lg: 'text-sm px-8 py-4 font-medium',
  };

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${
        variant !== 'minimal' ? sizes[size] : ''
      } ${widthClass} ${className}`}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};
