import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

const Accordion = ({ children, type = 'single', collapsible = true, defaultValue, ...props }) => {
  const [openItems, setOpenItems] = useState(() => {
    if (defaultValue !== undefined) {
      return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
    }
    return [];
  });

  const handleToggle = (value) => {
    if (type === 'single') {
      setOpenItems(openItems.includes(value) && collapsible ? [] : [value]);
    } else {
      setOpenItems((prev) =>
        prev.includes(value)
          ? prev.filter((item) => item !== value)
          : [...prev, value]
      );
    }
  };

  return (
    <div {...props}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, {
            openItems,
            onToggle: handleToggle,
          });
        }
        return child;
      })}
    </div>
  );
};

const AccordionItem = ({ value, children, openItems = [], onToggle, className, ...props }) => {
  const isOpen = openItems.includes(value);

  return (
    <div
      className={cn('border-b', className)}
      {...props}
    >
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, {
            isOpen,
            onToggle: () => onToggle(value),
          });
        }
        return child;
      })}
    </div>
  );
};

const AccordionTrigger = ({ children, isOpen, onToggle, className, ...props }) => (
  <button
    type="button"
    onClick={onToggle}
    className={cn(
      'flex w-full items-center justify-between py-4 font-medium transition-all hover:underline',
      className
    )}
    {...props}
  >
    {children}
    <ChevronDown
      className={cn(
        'h-4 w-4 shrink-0 transition-transform duration-200',
        isOpen && 'transform rotate-180'
      )}
    />
  </button>
);

const AccordionContent = ({ children, isOpen, className, ...props }) => (
  <div
    className={cn(
      'overflow-hidden transition-all',
      isOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
    )}
    {...props}
  >
    <div className={cn('pb-4 pt-0', className)}>{children}</div>
  </div>
);

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };




