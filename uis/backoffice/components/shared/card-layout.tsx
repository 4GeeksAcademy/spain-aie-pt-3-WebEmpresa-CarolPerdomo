type CardLayoutProps = {
  children: React.ReactNode;
  className?: string;
  as?: 'article' | 'div';
  variant?: 'service' | 'metric';
};

export function CardLayout({
  children,
  className = '',
  as: Component = 'article',
  variant = 'service',
}: CardLayoutProps) {
  const baseClasses = 'flex flex-col bg-white';
  const variantClasses = {
    service: 'min-h-72 p-6 sm:p-8',
    metric: 'border border-line p-5 sm:p-6',
  };

  return (
    <Component className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
      {children}
    </Component>
  );
}
