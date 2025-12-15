import React from 'react';
import { motion } from 'framer-motion';

const AnimatedButton = ({ children, className = '', onClick, type = 'button', disabled = false, ...props }) => {
  return (
    <motion.button
      type={type}
      className={className}
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 17,
      }}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default AnimatedButton;




