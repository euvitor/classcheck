export default function Button({
    children,
    variant = 'primary',
    size = 'md',
    disabled = false,
    isLoading = false,
    className = '',
    ...props
}) {
    const baseStyles = 'font-medium rounded-lg transition-all duration-200 active:scale-95 flex items-center justify-center hover:-translate-y-0.5';

    const variants = {
        primary: `
            bg-slate-900 text-white hover:bg-slate-800 hover:shadow-md
            dark:bg-emerald-600 dark:hover:bg-emerald-500
    `,

        secondary: `
            bg-white text-slate-700 border border-slate-200 hover:bg-slate-50
            dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700
    `,

        danger: `
            bg-red-500 text-white hover:bg-red-600 hover:shadow-md
            dark:bg-red-600 dark:hover:bg-red-700
    `,
    };

    const sizes = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-base',
        lg: 'px-6 py-3 text-lg',
    }

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading ? 'Carregando...' : children}
        </button>
    )
}