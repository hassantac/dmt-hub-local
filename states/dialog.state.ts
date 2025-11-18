import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

interface IGlobalState {
  errorDialog: {
    open: boolean;
    title?: string;
    authError?: boolean;
    message: string;
    btnText?: string;
    retryFunc?: VoidFunction;
  };
}

interface IGlobalActions {
  setErrorDialog: (dialogState: IGlobalState['errorDialog']) => void;
}

const useDialogState = create(
  immer<IGlobalState & IGlobalActions>(set => ({
    errorDialog: {
      open: false,
      message: '',
    },

    setErrorDialog: dialogState => {
      set(state => {
        state.errorDialog = dialogState;
      });
    },
  }))
);

export default useDialogState;
