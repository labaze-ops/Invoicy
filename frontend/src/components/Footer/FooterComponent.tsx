import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import { Box, Button, Container, Stack, Typography } from "@mui/material";
import Link from "next/link";

export default function FooterComponent() {
  return (
    <Box
      component="footer"
      sx={{
        py: { xs: 5, md: 6 },
        color: "#e8edf8",
        backgroundColor: "#101a2d",
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1.5fr 1fr" },
            gap: 4,
            alignItems: "start",
          }}
        >
          <Box>
            <Stack direction="row" spacing={1.2} alignItems="center">
              <Box
                sx={{
                  display: "grid",
                  placeItems: "center",
                  width: 38,
                  height: 38,
                  borderRadius: 2.3,
                  color: "#fff",
                  background: "linear-gradient(135deg, #6674f3, #4553d2)",
                }}
              >
                <ReceiptLongRounded fontSize="small" />
              </Box>
              <Typography variant="h6" fontWeight={800} letterSpacing="-.03em">
                Invoicy
              </Typography>
            </Stack>
            <Typography sx={{ mt: 2, maxWidth: 430, color: "#aebbd0", lineHeight: 1.8 }}>
              La facturation et le suivi de vos factures, réunis dans un espace
              pensé pour votre activité.
            </Typography>
          </Box>

          <Stack spacing={1.4} alignItems={{ xs: "flex-start", sm: "flex-end" }}>
            <Typography variant="subtitle2" fontWeight={750}>
              Pour aller plus loin
            </Typography>
            <Box
              component={Link}
              href="/#fonctionnalites"
              sx={{ color: "#c5cee0", textDecoration: "none", "&:hover": { color: "#fff" } }}
            >
              Fonctionnalités
            </Box>
            <Box
              component={Link}
              href="/faq"
              sx={{ color: "#c5cee0", textDecoration: "none", "&:hover": { color: "#fff" } }}
            >
              Foire aux questions
            </Box>
            <Button
              component={Link}
              href="/connexion"
              variant="text"
              endIcon={<ArrowForwardRounded />}
              sx={{
                px: 0,
                color: "#c5cee0",
                textTransform: "none",
                fontWeight: 700,
                "&:hover": { color: "#fff", backgroundColor: "transparent" },
              }}
            >
              Accéder à Invoicy
            </Button>
          </Stack>
        </Box>

        <Box
          sx={{
            mt: 5,
            pt: 2.5,
            borderTop: "1px solid rgba(255,255,255,.12)",
          }}
        >
          <Typography variant="body2" sx={{ color: "#98a7be" }}>
            © {new Date().getFullYear()} Invoicy
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
