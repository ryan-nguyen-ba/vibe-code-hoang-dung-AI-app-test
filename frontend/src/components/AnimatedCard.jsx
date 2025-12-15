import React from 'react';
import { motion } from 'framer-motion';

const AnimatedCard = ({ children, className = '', onClick }) => {
  return (
    <motion.div
      className={className}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 20,
      }}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedCard;




