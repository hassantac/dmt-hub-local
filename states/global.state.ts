import { IUserType } from 'types & schemas/auth/auth.types';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

interface IGlobalState {
  user?: IUserType | null;
  fusionToken?: string | null;
  cmsToken?: string | null;
  cmsStructure?: number | null;
}

interface IGlobalActions {
  setUserData: (user: IUserType) => void;
  updateUserData: (user: IUserType) => void;
  updateCmsToken: (token: string) => void;
  updateCmsStructure: (val: number) => void;
  updateFusionAuth: (val: string | null) => void;
  clearUserData: () => void;
}

const useGlobalState = create(
  immer<IGlobalState & IGlobalActions>(set => ({
    userRole: null,
    user: null,
    cmsToken: null,
    cmsStructure: null,
    fusionToken: null,
    setUserData: user =>
      set(state => {
        state.user = user;
      }),

    updateUserData: user =>
      set(state => {
        state.user = user;
      }),
    updateCmsToken: token =>
      set(state => {
        state.cmsToken = token;
      }),
    updateCmsStructure: val =>
      set(state => {
        state.cmsStructure = val;
      }),
    updateFusionAuth: val =>
      set(state => {
        state.fusionToken = val;
      }),
    clearUserData: () =>
      set(state => {
        state.user = null;
        state.cmsToken = null;
        state.cmsStructure = null;
        state.fusionToken = null;
      }),
  }))
);

export default useGlobalState;
