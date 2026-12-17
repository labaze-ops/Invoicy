"use client";
import { useState } from "react";
import NavBarComponent from "@/components/Navbar/NavBarComponent";
import FooterComponent from "@/components/Footer/FooterComponent";
import Box from "@mui/material/Box";
import Hero from "@/components/Hero/Hero";
import Alert from "@mui/material/Alert";
import CloseIcon from "@mui/icons-material/Close";
import { IconButton } from "@mui/material";
import useAuth from "@/hooks/useAuth";
import { useColorMode } from "@/context/ColorModeContext";

export default function Page() {
  const { isAuthenticated, userData } = useAuth();
  const { mode } = useColorMode();
  const [open, setOpen] = useState(true);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: mode === "dark" ? "#0c1424" : "#f6f8fc",
      }}
    >
      <NavBarComponent />
      {isAuthenticated && open && (
        <Box sx={{ py: 2, backgroundColor: mode === "dark" ? "#0c1424" : "#f6f8fc" }}>
          <Box sx={{ maxWidth: 1200, px: 2, mx: "auto" }}>
            <Alert
              severity="success"
              sx={{ width: "100%", maxWidth: 620, mx: "auto" }}
              action={
                <IconButton
                  aria-label="Fermer le message de bienvenue"
                  color="inherit"
                  size="small"
                  onClick={() => setOpen(false)}
                >
                  <CloseIcon fontSize="inherit" />
                </IconButton>
              }
            >
              Bienvenue, {userData?.firstname ?? userData?.email} ! Vous êtes connecté.
            </Alert>
          </Box>
        </Box>
      )}
      <Hero />
      <FooterComponent />
    </Box>
  );
}
