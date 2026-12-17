// hooks/useAuth.ts
import { useState, useEffect } from "react";

type AuthUser = {
  email: string;
  roles: string[];
  firstname?: string;
  lastname?: string;
};

const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [tokenExpired, setTokenExpired] = useState(false);
  const [userData, setUserData] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadCurrentUser = async () => {
      try {
        const response = await fetch(`${process.env.API_URL}/profile`, {
          credentials: "include",
          cache: "no-store",
        });

        if (!active) return;

        if (response.status === 401) {
          setTokenExpired(true);
          setIsAuthenticated(false);
          setUserData(null);
          return;
        }

        if (!response.ok) {
          throw new Error(`Profile request failed with status ${response.status}`);
        }

        const data = await response.json();
        setUserData(data.user);
        setIsAuthenticated(true);
        setTokenExpired(false);
      } catch (error) {
        if (active) {
          console.error("Erreur lors du chargement du profil :", error);
          setIsAuthenticated(false);
          setUserData(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadCurrentUser();

    return () => {
      active = false;
    };
  }, []);

  return { isAuthenticated, tokenExpired, userData, loading };
};

export default useAuth;
