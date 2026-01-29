import express from "express";
import cors from "cors"
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express4";

import typeDefs from "./graphql/schema.js";
import resolvers from "./graphql/resolvers.js";
import createContext from "./graphql/context.js";
import { graphqlUploadExpress } from "graphql-upload-minimal";


export async function startServer() {
  const app = express();
  const port = process.env.PORT || 4000;

  app.use(cors({
    origin: ["http://localhost:5173"],
    credentials: true
  }));

  app.use(graphqlUploadExpress({ maxFileSize: 10_000_000, maxFiles: 1 }));
  app.use(express.json());

  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  await server.start();

  app.use(
    "/graphql",
    expressMiddleware(server, {
      context: createContext,
    })
  );

  app.listen(port, () => {
    console.log(`🚀 Server ready at http://localhost:${port}/graphql`);
  });
}