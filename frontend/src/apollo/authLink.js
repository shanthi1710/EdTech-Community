import { setContext } from "@apollo/client/link/context";
import { getToken } from "../utils/storage";

export const authLink = setContext((_, { headers }) => {
  const token = getToken();
  return {
    headers: {
      ...headers,
      Authorization: token ? `Bearer ${token}` : "",
    },
  };
});
