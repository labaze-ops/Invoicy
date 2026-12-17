"use client";

import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import MenuRounded from "@mui/icons-material/MenuRounded";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useState } from "react";
import { useColorMode } from "../../context/ColorModeContext";
import ToggleColorMode from "../Toggle/ToggleColorMode";

const navigation = [
  { label: "Fonctionnalités", href: "/#fonctionnalites" },
  { label: "Notre approche", href: "/#pour-qui" },
  { label: "FAQ", href: "/faq" },
];

export default function NavBarComponent() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { mode, toggleColorMode } = useColorMode();
  const dark = mode === "dark";
  const textColor = dark ? "#f5f7ff" : "#1d2940";

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          color: textColor,
          backgroundColor: dark ? "rgba(12,20,36,.9)" : "rgba(255,255,255,.9)",
          borderBottom: `1px solid ${dark ? "rgba(255,255,255,.08)" : "rgba(28,43,71,.07)"}`,
          backdropFilter: "blur(16px)",
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: { xs: 68, md: 78 } }}>
            <Box
              component={Link}
              href="/"
              aria-label="Invoicy, accueil"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1.2,
                mr: "auto",
                color: "inherit",
                textDecoration: "none",
              }}
            >
              <Box
                sx={{
                  display: "grid",
                  placeItems: "center",
                  width: 40,
                  height: 40,
                  borderRadius: 2.5,
                  color: "#fff",
                  background: "linear-gradient(135deg, #6674f3, #4553d2)",
                }}
              >
                <ReceiptLongRounded />
              </Box>
              <Typography sx={{ fontWeight: 850, fontSize: "1.25rem", letterSpacing: "-.04em" }}>
                Invoicy
              </Typography>
            </Box>

            <Stack
              component="nav"
              aria-label="Navigation principale"
              direction="row"
              alignItems="center"
              spacing={3}
              sx={{ display: { xs: "none", md: "flex" } }}
            >
              {navigation.map(({ label, href }) => (
                <Button
                  key={href}
                  component={Link}
                  href={href}
                  sx={{
                    color: textColor,
                    textTransform: "none",
                    fontWeight: 650,
                    "&:hover": { color: "#5967e8", backgroundColor: "transparent" },
                  }}
                >
                  {label}
                </Button>
              ))}
              <ToggleColorMode mode={mode} toggleColorMode={toggleColorMode} />
              <Button
                component={Link}
                href="/connexion"
                variant="contained"
                endIcon={<ArrowForwardRounded />}
                sx={{
                  px: 2.2,
                  py: 1.15,
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontWeight: 750,
                  background: "linear-gradient(100deg, #5967e8, #4655d3)",
                  boxShadow: "none",
                  "&:hover": { background: "linear-gradient(100deg, #4d5bd8, #3e4cc5)" },
                }}
              >
                Se connecter
              </Button>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ display: { xs: "flex", md: "none" } }}>
              <ToggleColorMode mode={mode} toggleColorMode={toggleColorMode} />
              <IconButton
                aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
                sx={{ color: textColor }}
              >
                {menuOpen ? <CloseRounded /> : <MenuRounded />}
              </IconButton>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer
        anchor="right"
        open={menuOpen}
        onClose={closeMenu}
        PaperProps={{
          sx: {
            width: "min(86vw, 340px)",
            p: 3,
            color: textColor,
            backgroundColor: dark ? "#101a2d" : "#fff",
          },
        }}
      >
        <Stack component="nav" aria-label="Navigation mobile" spacing={1.5} sx={{ pt: 2 }}>
          {navigation.map(({ label, href }) => (
            <Button
              key={href}
              component={Link}
              href={href}
              onClick={closeMenu}
              sx={{
                justifyContent: "flex-start",
                py: 1.3,
                color: textColor,
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              {label}
            </Button>
          ))}
          <Button
            component={Link}
            href="/connexion"
            onClick={closeMenu}
            variant="contained"
            endIcon={<ArrowForwardRounded />}
            sx={{
              mt: 1,
              py: 1.3,
              borderRadius: 2.5,
              textTransform: "none",
              fontWeight: 750,
              background: "linear-gradient(100deg, #5967e8, #4655d3)",
            }}
          >
            Se connecter
          </Button>
        </Stack>
      </Drawer>
    </>
  );
}
