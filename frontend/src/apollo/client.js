import { ApolloClient, InMemoryCache } from "@apollo/client";
import { createUploadLink } from "apollo-upload-client";
import { authLink } from "./authLink";

const uploadLink = createUploadLink({
  uri: "http://localhost:4000/graphql",
  credentials: "include",
  headers: {
    "apollo-require-preflight": "true",  
  },
});

export const client = new ApolloClient({
  link: authLink.concat(uploadLink),   
  cache: new InMemoryCache(),
});



