import { createSlice } from "@reduxjs/toolkit";
import { ADMIN_USER } from "../constants/adminUser";

// Clave dedicada a la sesion local del admin.
const LOCAL_STORAGE_AUTH_KEY = "movieflix-admin-auth";

// Recupera la sesion guardada en el navegador para mantener al usuario logueado.
const loadStoredSession = () => {
  try {
    const storedSession = localStorage.getItem(LOCAL_STORAGE_AUTH_KEY);

    if (!storedSession) {
      return { user: null, token: null };
    }

    const parsedSession = JSON.parse(storedSession);
    const normalizedUser =
      parsedSession.user?._id === ADMIN_USER._id
        ? {
            // Si habia una version vieja del admin en localStorage, se completa
            // con la informacion actual, incluida la imagen de perfil.
            ...parsedSession.user,
            ...ADMIN_USER,
            password: undefined,
          }
        : parsedSession.user ?? null;

    return {
      user: normalizedUser,
      token: parsedSession.token ?? null,
    };
  } catch (error) {
    localStorage.removeItem(LOCAL_STORAGE_AUTH_KEY);
    return { user: null, token: null };
  }
};

// Guarda la sesion actual en localStorage cada vez que el admin inicia sesion.
const persistSession = (user, token) => {
  localStorage.setItem(
    LOCAL_STORAGE_AUTH_KEY,
    JSON.stringify({
      user,
      token,
    })
  );
};

// Elimina la sesion local al cerrar sesion.
const clearStoredSession = () => {
  localStorage.removeItem(LOCAL_STORAGE_AUTH_KEY);
};

const storedSession = loadStoredSession();

const initialState = {
  mode: "light",
  user: storedSession.user,
  token: storedSession.token,
  posts: [],
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setMode: (state) => {
      state.mode = state.mode === "light" ? "dark" : "light";
    },
    setLogin: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      persistSession(action.payload.user, action.payload.token);
    },
    setLogout: (state) => {
      state.user = null;
      state.token = null;
      clearStoredSession();
    },
    setFriends: (state, action) => {
      if (state.user) {
        state.user.friends = action.payload.friends;
      } else {
        console.error("user friends non-existent :(");
      }
    },
    setPosts: (state, action) => {
      state.posts = action.payload.posts;
    },
    setPost: (state, action) => {
      const updatedPosts = state.posts.map((post) => {
        if (post._id === action.payload.post._id) return action.payload.post;
        return post;
      });
      state.posts = updatedPosts;
    },
  },
});

export const { setMode, setLogin, setLogout, setFriends, setPosts, setPost } =
  authSlice.actions;

export default authSlice.reducer;
export { ADMIN_USER, LOCAL_STORAGE_AUTH_KEY };
