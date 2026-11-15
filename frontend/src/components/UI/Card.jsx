export const Card = ({ children, className = '', ...props }) => (
  <div className={`bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 transition-all duration-200 hover:shadow-card-hover ${className}`} {...props}>
    {children}
  </div>
);
