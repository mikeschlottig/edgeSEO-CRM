
import React, { ReactNode } from 'react';

interface HeaderProps {
  title: string;
  children?: ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ title, children }) => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
      <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{title}</h1>
      <div className="flex items-center gap-2">
        {children}
      </div>
    </div>
  );
};
