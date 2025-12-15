import { Toaster, toast as sonnerToast } from 'sonner';
import { useDarkMode } from '../../context/DarkModeContext';

export interface ToastProps {
  title: string;
  description?: string;
  variant?: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

export const useToast = () => {
  const showToast = ({ title, description, variant = 'info', duration = 3000 }: ToastProps) => {
    switch (variant) {
      case 'success':
        sonnerToast.success(title, {
          description,
          duration,
        });
        break;
      case 'error':
        sonnerToast.error(title, {
          description,
          duration,
        });
        break;
      case 'warning':
        sonnerToast.warning(title, {
          description,
          duration,
        });
        break;
      default:
        sonnerToast.info(title, {
          description,
          duration,
        });
    }
  };

  return { toast: showToast };
};

export const ToastProvider = () => {
  const { isDark } = useDarkMode();

  return (
    <Toaster
      position="bottom-right"
      theme={isDark ? 'dark' : 'light'}
      richColors
      closeButton
    />
  );
};

export default ToastProvider;








