import { createContext, useContext, useState } from "react";
import api, { R } from "../services/api";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    localStorage.getItem("token") ? JSON.parse(localStorage.getItem("user")) : null
  );
  const login = async (email, password) => {
    const { data } = await api.post(`${R.auth}/login`, { email, password });
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  };
  const logout = () => { localStorage.clear(); setUser(null); };
  return (
    <Ctx.Provider value={{ user, isAdmin: user?.role === "ADMIN", login, logout }}>
      {children}
    </Ctx.Provider>
  );
}
