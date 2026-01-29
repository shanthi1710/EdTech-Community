import jwt from "jsonwebtoken";

export default function createContext({ req }) {
  const token = req.headers.authorization || "";

  if (!token) 
  {
    return { user: null };
  }

  try {
    const decoded = jwt.verify(token.replace("Bearer ", ""), process.env.JWT_SECRET);
    return { user: decoded };
  } catch (err) {
    return { user: null };
  }
}
