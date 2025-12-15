import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import { X } from 'lucide-react';

const AlertDialog = ({ 
  open: controlledOpen, 
  onOpenChange, 
  children,
  defaultOpen = false 
}) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  
  const handleOpenChange = (newOpen) => {
    if (!isControlled) {
      setInternalOpen(newOpen);
    }
    if (onOpenChange) {
      onOpenChange(newOpen);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 animate-in fade-in-0"
        onClick={() => handleOpenChange(false)}
      />
      
      {/* Content */}
      <div className="relative z-50 w-full max-w-lg mx-4">
        {React.cloneElement(children, { onOpenChange: handleOpenChange })}
      </div>
    </div>
  );
};

const AlertDialogTrigger = ({ children, onClick }) => {
  return React.cloneElement(children, { onClick });
};

const AlertDialogContent = ({ children, className, onOpenChange, ...props }) => {
  return (
    <div
      className={cn(
        'bg-white dark:bg-gray-800 rounded-lg shadow-lg border',
        'p-6 animate-in fade-in-0 zoom-in-95',
        className
      )}
      {...props}
    >
      {children}
      <button
        onClick={() => onOpenChange && onOpenChange(false)}
        className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

const AlertDialogHeader = ({ children, className, ...props }) => (
  <div className={cn('flex flex-col space-y-2 text-center sm:text-left', className)} {...props}>
    {children}
  </div>
);

const AlertDialogTitle = ({ children, className, ...props }) => (
  <h2 className={cn('text-lg font-semibold', className)} {...props}>
    {children}
  </h2>
);

const AlertDialogDescription = ({ children, className, ...props }) => (
  <p className={cn('text-sm text-muted-foreground', className)} {...props}>
    {children}
  </p>
);

const AlertDialogFooter = ({ children, className, ...props }) => (
  <div
    className={cn(
      'flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

const AlertDialogCancel = ({ children, onClick, className, ...props }) => (
  <button
    className={cn(
      'mt-2 sm:mt-0 px-4 py-2 rounded-md border border-gray-300',
      'hover:bg-gray-50 dark:hover:bg-gray-700',
      className
    )}
    onClick={onClick}
    {...props}
  >
    {children || 'Cancel'}
  </button>
);

const AlertDialogAction = ({ children, onClick, className, ...props }) => (
  <button
    className={cn(
      'px-4 py-2 rounded-md bg-red-600 text-white',
      'hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800',
      className
    )}
    onClick={onClick}
    {...props}
  >
    {children || 'Continue'}
  </button>
);

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
};




