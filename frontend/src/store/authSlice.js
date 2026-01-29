import { createSlice } from "@reduxjs/toolkit";
import { getToken, saveToken, removeToken } from "../utils/storage";

const initialToken = getToken();
let initialUser = null;

if (initialToken) {
  try {
    initialUser = JSON.parse(atob(initialToken.split(".")[1]));
  } catch (e) {
    console.log(e)
    initialUser = null;
  }
}

const authSlice = createSlice({
  name: "auth",
  initialState: {
    token: initialToken || null,
    user: initialUser,
  },
  reducers: {
    loginSuccess: (state, action) => {
      const token = action.payload;
      saveToken(token);
      state.token = token;
      state.user = JSON.parse(atob(token.split(".")[1]));
    },

    logout: (state) => {
      removeToken();
      state.token = null;
      state.user = null;
    },
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
