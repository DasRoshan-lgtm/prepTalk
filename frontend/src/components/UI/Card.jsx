export const Card = ({ children, className = '', ...props }) => (
  <div className={`bg-white rounded-xl border border-stone-200/90 shadow-card p-6 transition-all duration-150 hover:border-stone-300 hover:shadow-card-hover ${className}`} {...props}>
    {children}
  </div>
);
