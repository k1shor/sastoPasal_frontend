import { baseApi } from '@/store/api/base-api';

// UNVERIFIED: the Express controller exports `login`, but its mount path is not
// known from the frontend repo. Change this one constant when the backend route
// file confirms it (e.g. '/auth/login').
export const LOGIN_PATH = '/login';
export const REGISTER_PATH = '/register';

// UNVERIFIED: the controller exports `forgetPassword`; its mount path and body
// are not known from the frontend repo. Body is assumed to be { email }.
export const FORGOT_PASSWORD_PATH = '/forgot-password';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      // Body matches the controller: { email, password }.
      // Response: { message, token, user: { _id, username, email, role, sellerStatus } }
      query: (body) => ({ url: LOGIN_PATH, method: 'POST', body }),
    }),

    register: builder.mutation({
      // Body matches the controller: { username, email, password }.
      // `role` is intentionally omitted so the backend decides it.
      query: (body) => ({ url: REGISTER_PATH, method: 'POST', body }),
    }),

    forgotPassword: builder.mutation({
      // Body: { email }. The backend emails a reset link; there is no token in
      // the response, so the UI only confirms the request was accepted.
      query: (body) => ({ url: FORGOT_PASSWORD_PATH, method: 'POST', body }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useForgotPasswordMutation } = authApi;
