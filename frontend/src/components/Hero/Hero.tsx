"use client";

import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";
import GroupsRounded from "@mui/icons-material/GroupsRounded";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import TimelineRounded from "@mui/icons-material/TimelineRounded";
import {
  Box,
  Button,
  Chip,
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useColorMode } from "@/context/ColorModeContext";

const features = [
  {
    icon: ReceiptLongRounded,
    title: "Des factures au même endroit",
    description:
      "Créez et retrouvez vos factures sans vous disperser entre plusieurs outils.",
    color: "#5967e8",
    background: "#eef0ff",
  },
  {
    icon: GroupsRounded,
    title: "Des clients bien organisés",
    description:
      "Gardez les informations de vos clients à portée de main pour facturer plus simplement.",
    color: "#078a78",
    background: "#e7f7f3",
  },
  {
    icon: TimelineRounded,
    title: "Un suivi clair, d'un coup d'œil",
    description:
      "Repérez les factures en attente, payées ou à relancer et sachez où vous en êtes.",
    color: "#bd6b14",
    background: "#fff3e5",
  },
];

function InvoicePreview({ dark }: { dark: boolean }) {
  const cardBackground = dark ? "#172238" : "#ffffff";
  const subtleText = dark ? "#aebbd0" : "#718096";

  return (
    <Box sx={{ position: "relative", maxWidth: 500, mx: "auto", width: "100%" }}>
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          inset: "8% 2% -5% 10%",
          borderRadius: 8,
          background:
            "linear-gradient(135deg, rgba(89,103,232,.28), rgba(17,183,154,.2))",
          filter: "blur(42px)",
        }}
      />
      <Paper
        component="article"
        aria-label="Aperçu de démonstration d'une facture"
        elevation={0}
        sx={{
          position: "relative",
          p: { xs: 2.5, sm: 3.5 },
          borderRadius: 5,
          backgroundColor: cardBackground,
          border: `1px solid ${dark ? "rgba(255,255,255,.1)" : "#e8edf5"}`,
          boxShadow: dark
            ? "0 28px 80px rgba(0,0,0,.32)"
            : "0 28px 80px rgba(38,54,91,.12)",
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                display: "grid",
                placeItems: "center",
                width: 42,
                height: 42,
                borderRadius: 2.5,
                color: "#fff",
                background: "linear-gradient(135deg, #6674f3, #4553d2)",
              }}
            >
              <ReceiptLongRounded fontSize="small" />
            </Box>
            <Box>
              <Typography fontWeight={750} sx={{ color: dark ? "#f5f7ff" : "#202b43" }}>
                Aperçu de facture
              </Typography>
              <Typography variant="caption" sx={{ color: subtleText }}>
                Exemple
              </Typography>
            </Box>
          </Stack>
          <Chip
            size="small"
            label="En attente"
            sx={{
              fontWeight: 700,
              color: dark ? "#ffdc91" : "#925c05",
              backgroundColor: dark ? "rgba(245,174,55,.16)" : "#fff3d8",
            }}
          />
        </Stack>

        <Box
          sx={{
            mt: 3.5,
            p: 2.5,
            borderRadius: 3,
            backgroundColor: dark ? "#111a2b" : "#f7f8fc",
          }}
        >
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Box>
              <Typography variant="overline" sx={{ color: subtleText, letterSpacing: 1.2 }}>
                FACTURE #DEMO-014
              </Typography>
              <Typography variant="h6" fontWeight={750} sx={{ color: dark ? "#f5f7ff" : "#202b43" }}>
                Atelier Lumen
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: subtleText }}>
              Exemple
            </Typography>
          </Stack>
          <Box sx={{ my: 2.5, height: "1px", backgroundColor: dark ? "#29354a" : "#e5e9f1" }} />
          <Stack spacing={1.5}>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" sx={{ color: subtleText }}>
                Identité visuelle
              </Typography>
              <Typography variant="body2" fontWeight={650} sx={{ color: dark ? "#e7ecf7" : "#34415a" }}>
                850,00 €
              </Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" sx={{ color: subtleText }}>
                Accompagnement
              </Typography>
              <Typography variant="body2" fontWeight={650} sx={{ color: dark ? "#e7ecf7" : "#34415a" }}>
                390,00 €
              </Typography>
            </Stack>
          </Stack>
          <Box sx={{ my: 2.5, height: "1px", backgroundColor: dark ? "#29354a" : "#e5e9f1" }} />
          <Stack direction="row" justifyContent="space-between" alignItems="baseline">
            <Typography fontWeight={700} sx={{ color: dark ? "#f5f7ff" : "#202b43" }}>
              Total
            </Typography>
            <Typography variant="h5" fontWeight={800} sx={{ color: dark ? "#f5f7ff" : "#202b43" }}>
              1 240,00 €
            </Typography>
          </Stack>
        </Box>

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mt: 2.5, color: dark ? "#aebbd0" : "#68768c" }}
        >
          <CheckCircleRounded sx={{ color: "#13a985", fontSize: 19 }} />
          <Typography variant="body2">Un suivi lisible à chaque étape</Typography>
        </Stack>
      </Paper>
      <Paper
        elevation={0}
        sx={{
          position: "absolute",
          right: { xs: -4, sm: -25 },
          bottom: { xs: -28, sm: -22 },
          p: 1.5,
          borderRadius: 3,
          display: "flex",
          alignItems: "center",
          gap: 1.2,
          backgroundColor: cardBackground,
          border: `1px solid ${dark ? "rgba(255,255,255,.1)" : "#e8edf5"}`,
          boxShadow: "0 12px 35px rgba(38,54,91,.13)",
        }}
      >
        <CheckCircleRounded sx={{ color: "#13a985" }} />
        <Box>
          <Typography variant="caption" display="block" sx={{ color: subtleText }}>
            Exemple de statut
          </Typography>
          <Typography variant="body2" fontWeight={750} sx={{ color: dark ? "#f5f7ff" : "#202b43" }}>
            Facture payée
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}

export default function Hero() {
  const { mode } = useColorMode();
  const dark = mode === "dark";
  const text = dark ? "#f5f7ff" : "#18243b";
  const muted = dark ? "#b3bfd2" : "#63718a";
  const sectionBackground = dark ? "#101a2d" : "#ffffff";
  const cardBackground = dark ? "#172238" : "#ffffff";

  return (
    <Box component="main" sx={{ color: text }}>
      <Box
        component="section"
        aria-labelledby="home-title"
        sx={{
          overflow: "hidden",
          py: { xs: 8, md: 13 },
          background: dark
            ? "radial-gradient(ellipse at 78% 15%, rgba(84,98,227,.2), transparent 38%), #0c1424"
            : "radial-gradient(ellipse at 80% 10%, rgba(113,131,255,.14), transparent 37%), #f6f8fc",
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1.02fr .98fr" },
              gap: { xs: 7, md: 8 },
              alignItems: "center",
            }}
          >
            <Box>
              <Chip
                label="La facturation, plus simple au quotidien"
                sx={{
                  mb: 3,
                  px: 0.5,
                  fontWeight: 700,
                  color: dark ? "#c5ccff" : "#4c59c5",
                  backgroundColor: dark ? "rgba(111,124,255,.15)" : "#eceeff",
                }}
              />
              <Typography
                id="home-title"
                component="h1"
                variant="h1"
                sx={{
                  maxWidth: 680,
                  fontSize: { xs: "2.7rem", sm: "3.5rem", md: "4.15rem" },
                  lineHeight: 1.08,
                  letterSpacing: "-.055em",
                  fontWeight: 820,
                  color: text,
                }}
              >
                Vos factures en ordre.
                <Box
                  component="span"
                  sx={{
                    display: "block",
                    background: "linear-gradient(90deg, #6875ef 0%, #13a985 100%)",
                    backgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  L&apos;esprit plus léger.
                </Box>
              </Typography>
              <Typography
                sx={{
                  mt: 2.5,
                  maxWidth: 570,
                  fontSize: { xs: "1.05rem", md: "1.16rem" },
                  lineHeight: 1.8,
                  color: muted,
                }}
              >
                Créez vos factures, retrouvez vos clients et suivez chaque paiement
                avec une vue claire, pensée pour votre activité.
              </Typography>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 4 }}>
                <Button
                  component={Link}
                  href="/connexion"
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardRounded />}
                  sx={{
                    minHeight: 54,
                    px: 3,
                    borderRadius: 3,
                    textTransform: "none",
                    fontSize: "1rem",
                    fontWeight: 750,
                    background: "linear-gradient(100deg, #5967e8, #4655d3)",
                    boxShadow: "0 12px 24px rgba(81,96,220,.24)",
                    "&:hover": {
                      background: "linear-gradient(100deg, #4d5bd8, #3e4cc5)",
                      boxShadow: "0 14px 26px rgba(81,96,220,.3)",
                    },
                  }}
                >
                  Accéder à mon espace
                </Button>
                <Button
                  component={Link}
                  href="#fonctionnalites"
                  variant="text"
                  size="large"
                  sx={{
                    minHeight: 54,
                    px: 2.5,
                    borderRadius: 3,
                    textTransform: "none",
                    fontSize: "1rem",
                    fontWeight: 700,
                    color: text,
                  }}
                >
                  Découvrir Invoicy
                </Button>
              </Stack>
              <Typography sx={{ mt: 2.5, fontSize: ".9rem", color: muted }}>
                Indépendants · EI · SARL · SASU
              </Typography>
            </Box>

            <InvoicePreview dark={dark} />
          </Box>
        </Container>
      </Box>

      <Box
        component="section"
        id="fonctionnalites"
        aria-labelledby="features-title"
        sx={{ py: { xs: 8, md: 11 }, backgroundColor: sectionBackground, scrollMarginTop: 88 }}
      >
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 650, mb: 5, mx: { xs: 0, md: "auto" }, textAlign: { xs: "left", md: "center" } }}>
            <Typography
              variant="overline"
              sx={{ color: "#5967e8", fontWeight: 800, letterSpacing: 1.5 }}
            >
              MOINS DE DISPERSION, PLUS DE VISIBILITÉ
            </Typography>
            <Typography
              id="features-title"
              component="h2"
              variant="h2"
              sx={{
                mt: 1,
                fontSize: { xs: "2rem", md: "2.75rem" },
                letterSpacing: "-.04em",
                fontWeight: 800,
                color: text,
              }}
            >
              Tout le nécessaire pour garder le fil
            </Typography>
            <Typography sx={{ mt: 1.5, lineHeight: 1.8, color: muted }}>
              Une expérience simple pour gérer vos clients et vos factures sans
              perdre de vue leur statut.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
              gap: 2.5,
            }}
          >
            {features.map(({ icon: Icon, title, description, color, background }) => (
              <Paper
                key={title}
                elevation={0}
                sx={{
                  p: 3.5,
                  minHeight: 220,
                  borderRadius: 4,
                  backgroundColor: cardBackground,
                  border: `1px solid ${dark ? "rgba(255,255,255,.08)" : "#e9edf5"}`,
                  boxShadow: dark ? "none" : "0 12px 35px rgba(31,47,83,.045)",
                }}
              >
                <Box
                  sx={{
                    display: "grid",
                    placeItems: "center",
                    width: 50,
                    height: 50,
                    borderRadius: 3,
                    color,
                    backgroundColor: dark ? `${color}24` : background,
                  }}
                >
                  <Icon />
                </Box>
                <Typography component="h3" variant="h6" sx={{ mt: 2.5, fontWeight: 750, color: text }}>
                  {title}
                </Typography>
                <Typography sx={{ mt: 1, lineHeight: 1.7, color: muted }}>
                  {description}
                </Typography>
              </Paper>
            ))}
          </Box>
        </Container>
      </Box>

      <Box
        component="section"
        id="pour-qui"
        aria-labelledby="workflow-title"
        sx={{
          py: { xs: 8, md: 10 },
          background: dark
            ? "linear-gradient(135deg, #111b30, #0d1627)"
            : "linear-gradient(135deg, #f1f3ff, #f2fbf8)",
          scrollMarginTop: 88,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "0.9fr 1.1fr" },
              gap: { xs: 4, md: 9 },
              alignItems: "center",
            }}
          >
            <Box>
              <Typography
                variant="overline"
                sx={{ color: "#5967e8", fontWeight: 800, letterSpacing: 1.5 }}
              >
                UN PARCOURS SANS DÉTOUR
              </Typography>
              <Typography
                id="workflow-title"
                component="h2"
                variant="h2"
                sx={{
                  mt: 1,
                  fontSize: { xs: "2rem", md: "2.7rem" },
                  letterSpacing: "-.04em",
                  fontWeight: 800,
                  color: text,
                }}
              >
                De la facture au suivi, simplement.
              </Typography>
              <Typography sx={{ mt: 2, lineHeight: 1.8, color: muted }}>
                Que vous soyez indépendant ou dirigeant d&apos;une société, gardez
                une vue claire sur votre activité de facturation.
              </Typography>
            </Box>
            <Stack spacing={2}>
              {[
                ["01", "Ajoutez vos clients", "Retrouvez leurs informations sans les ressaisir."],
                ["02", "Créez vos factures", "Préparez vos documents depuis un espace dédié."],
                ["03", "Suivez leur évolution", "Identifiez les factures en attente et celles réglées."],
              ].map(([number, title, description]) => (
                <Paper
                  key={number}
                  elevation={0}
                  sx={{
                    display: "flex",
                    gap: 2.5,
                    alignItems: "flex-start",
                    p: 2.5,
                    borderRadius: 3.5,
                    backgroundColor: cardBackground,
                    border: `1px solid ${dark ? "rgba(255,255,255,.08)" : "#e9edf5"}`,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "1rem",
                      fontWeight: 800,
                      color: "#5967e8",
                      backgroundColor: dark ? "rgba(111,124,255,.15)" : "#eceeff",
                      borderRadius: 2,
                      px: 1.2,
                      py: 0.8,
                    }}
                  >
                    {number}
                  </Typography>
                  <Box>
                    <Typography component="h3" fontWeight={750} sx={{ color: text }}>
                      {title}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.5, lineHeight: 1.7, color: muted }}>
                      {description}
                    </Typography>
                  </Box>
                </Paper>
              ))}
            </Stack>
          </Box>
        </Container>
      </Box>

      <Box sx={{ py: { xs: 7, md: 9 }, backgroundColor: sectionBackground }}>
        <Container maxWidth="lg">
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 5 },
              borderRadius: 5,
              color: "#fff",
              background: "linear-gradient(115deg, #5362df 0%, #6573ed 52%, #138f83 140%)",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                alignItems: { xs: "flex-start", md: "center" },
                justifyContent: "space-between",
                gap: 3,
              }}
            >
              <Box>
                <Typography component="h2" variant="h4" fontWeight={800} letterSpacing="-.03em">
                  Prêt à simplifier votre facturation ?
                </Typography>
                <Typography sx={{ mt: 1, color: "rgba(255,255,255,.82)", lineHeight: 1.7 }}>
                  Créez votre espace et gardez vos factures à portée de main.
                </Typography>
              </Box>
              <Button
                component={Link}
                href="/connexion"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardRounded />}
                sx={{
                  flexShrink: 0,
                  px: 2.5,
                  minHeight: 52,
                  borderRadius: 3,
                  color: "#25345b",
                  backgroundColor: "#fff",
                  textTransform: "none",
                  fontWeight: 750,
                  "&:hover": { backgroundColor: "#f0f2ff" },
                }}
              >
                Accéder à Invoicy
              </Button>
            </Box>
          </Paper>
        </Container>
      </Box>
    </Box>
  );
}
