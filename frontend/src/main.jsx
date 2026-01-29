import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ApolloProvider } from "@apollo/client";
import { Provider } from "react-redux";
import { client } from "./apollo/client";
import { Toaster } from "react-hot-toast";
import { store } from "./store/store";
import App from "./App";
import "./index.css";
import ThemeProvider from "./utils/ThemeProvider.jsx";


ReactDOM.createRoot(document.getElementById("root")).render(
   <BrowserRouter>
    <ApolloProvider client={client}>
      <Provider store={store}>
        <ThemeProvider>
          <App />
          <Toaster position="top-right" reverseOrder={false} />
        </ThemeProvider>
      </Provider>
    </ApolloProvider>
  </BrowserRouter>
);
