import { useEffect } from "react";
import "./App.css";
import { Provider, useDispatch } from "react-redux";
import authService from "@/appwrite/auth.js";
import { login, logout } from "./store/authSlice";
import { RouterProvider } from "react-router-dom";
import store from "./store/store";
import router from "./router";

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    authService.getCurrentUser().then((userData) => {
      if (userData) {
        dispatch(login({ userData }));
      } else {
        dispatch(logout());
      }
    });
  }, [dispatch]);

  return <RouterProvider router={router} />;
};

const AppWrapper = () => (
  <Provider store={store}>
    <App />
  </Provider>
);

export default AppWrapper;
