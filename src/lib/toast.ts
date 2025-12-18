import { toast } from "sonner";

/**
 * Toast utility functions for consistent toast notifications across the app
 */

export const showToast = {
  /**
   * Show a success toast
   */
  success: (message: string, description?: string) => {
    return toast.success(message, {
      description,
      duration: 4000,
    });
  },

  /**
   * Show an error toast
   */
  error: (message: string, description?: string) => {
    return toast.error(message, {
      description,
      duration: 5000,
    });
  },

  /**
   * Show an info toast
   */
  info: (message: string, description?: string) => {
    return toast.info(message, {
      description,
      duration: 4000,
    });
  },

  /**
   * Show a warning toast
   */
  warning: (message: string, description?: string) => {
    return toast.warning(message, {
      description,
      duration: 4000,
    });
  },

  /**
   * Show a loading toast (returns a toast ID for dismissing)
   */
  loading: (message: string) => {
    return toast.loading(message);
  },

  /**
   * Show a promise toast (for async operations)
   */
  promise: <T,>(
    promise: Promise<T>,
    options: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: Error) => string);
    }
  ) => {
    return toast.promise(promise, options);
  },

  /**
   * Dismiss a toast by ID
   */
  dismiss: (toastId: string | number) => {
    toast.dismiss(toastId);
  },
};

