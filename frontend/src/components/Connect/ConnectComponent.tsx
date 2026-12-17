"use client";

import React, { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";
import LockOutlined from "@mui/icons-material/LockOutlined";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import VisibilityOffOutlined from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  IconButton,
  InputAdornment,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useColorMode } from "@/context/ColorModeContext";

const businessStatuses = [
  { value: "free-lance", label: "Freelance" },
  { value: "EI", label: "Entreprise individuelle" },
  { value: "SARL", label: "SARL" },
  { value: "SASU", label: "SASU" },
];

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2.5,
    backgroundColor: "transparent",
  },
};

type ConnectComponentProps = {
  initialResetToken?: string | null;
};

const ConnectComponent: React.FC<ConnectComponentProps> = ({ initialResetToken = null }) => {
  const router = useRouter();
  const { mode } = useColorMode();
  const dark = mode === "dark";
  const [isRegister, setIsRegister] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(initialResetToken);
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [statut, setStatut] = useState("");
  const [siren, setSiren] = useState("");
  const [siret, setSiret] = useState("");
  const [capitalSocial, setCapitalSocial] = useState("");
  const [numRcs, setNumRcs] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSuperAdminModalOpen, setIsSuperAdminModalOpen] = useState(false);
  const isResetPassword = resetToken !== null;

  const clearFeedback = () => {
    setErrorMessage("");
    setSuccessMessage("");
  };

  const validateStep = () => {
    if (step === 1) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setErrorMessage("Saisissez une adresse e-mail valide.");
        return false;
      }
      if (password.length < 12) {
        setErrorMessage("Votre mot de passe doit contenir au moins 12 caractères.");
        return false;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Les mots de passe ne correspondent pas.");
        return false;
      }
    }

    if (step === 2) {
      if (!firstName.trim() || !lastName.trim()) {
        setErrorMessage("Renseignez votre prénom et votre nom.");
        return false;
      }
      if (!statut) {
        setErrorMessage("Sélectionnez le statut juridique de votre activité.");
        return false;
      }
    }

    if (step === 3) {
      if (statut === "free-lance" && !siren.trim()) {
        setErrorMessage("Renseignez votre numéro SIREN.");
        return false;
      }
      if (statut === "EI" && !siret.trim()) {
        setErrorMessage("Renseignez votre numéro SIRET.");
        return false;
      }
      if ((statut === "SARL" || statut === "SASU") && (!numRcs.trim() || !capitalSocial.trim())) {
        setErrorMessage("Renseignez votre numéro RCS et votre capital social.");
        return false;
      }
      if (!acceptTerms) {
        setErrorMessage("Vous devez accepter les conditions pour continuer.");
        return false;
      }
    }

    return true;
  };

  const nextStep = () => {
    clearFeedback();
    if (validateStep()) {
      setStep((currentStep) => Math.min(currentStep + 1, 3));
    }
  };

  const previousStep = () => {
    clearFeedback();
    setStep((currentStep) => Math.max(currentStep - 1, 1));
  };

  const toggleMode = () => {
    setIsRegister((current) => !current);
    setIsForgotPassword(false);
    setStep(1);
    clearFeedback();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearFeedback();

    if (isRegister && !validateStep()) {
      return;
    }

    if (isResetPassword) {
      if (
        newPassword.length < 12 ||
        !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/.test(newPassword)
      ) {
        setErrorMessage(
          "Le mot de passe doit contenir au moins 12 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial.",
        );
        return;
      }
      if (newPassword !== confirmNewPassword) {
        setErrorMessage("Les mots de passe ne correspondent pas.");
        return;
      }
    }

    setLoading(true);
    const endpoint = isRegister
      ? "/register"
      : isResetPassword
        ? "/password-reset/reset"
        : isForgotPassword
          ? "/password-reset/request"
          : "/login_check";
    const payload = isRegister
      ? {
          email,
          password,
          confirmPassword,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          statut,
          siren,
          siret,
          capital_social: capitalSocial,
          num_rcs: numRcs,
          acceptTerms,
        }
      : isResetPassword
        ? { token: resetToken, password: newPassword, confirmPassword: confirmNewPassword }
        : isForgotPassword
          ? { email }
          : { email, password };

    try {
      const response = await fetch(`${process.env.API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      let data: Record<string, unknown> = {};
      try {
        data = (await response.json()) as Record<string, unknown>;
      } catch {
        if (response.ok && !isRegister) {
          throw new Error("La réponse du serveur est invalide. Réessayez dans quelques instants.");
        }
      }

      if (!response.ok) {
        const apiMessage =
          typeof data.message === "string"
            ? data.message
            : typeof data.error === "string"
              ? data.error
              : undefined;
        throw new Error(
          apiMessage ?? "La connexion ou l’inscription a échoué. Vérifiez vos informations.",
        );
      }

      if (isForgotPassword) {
        setSuccessMessage(
          typeof data.message === "string"
            ? data.message
            : "Si cette adresse est associée à un compte, un lien de réinitialisation va être envoyé.",
        );
        return;
      }

      if (isResetPassword) {
        setSuccessMessage("Votre mot de passe a été modifié. Vous pouvez maintenant vous connecter.");
        setResetToken(null);
        setNewPassword("");
        setConfirmNewPassword("");
        setPassword("");
        setConfirmPassword("");
        window.history.replaceState({}, "", window.location.pathname);
        return;
      }

      if (isRegister) {
        setSuccessMessage(
          "Votre inscription est enregistrée. Consultez votre boîte e-mail pour vérifier votre compte.",
        );
        return;
      }

      const user = data.user;
      if (!user || typeof user !== "object" || !("roles" in user) || !Array.isArray(user.roles)) {
        throw new Error("La réponse du serveur est invalide. Réessayez dans quelques instants.");
      }
      const roles = user.roles as string[];

      if (roles.includes("ROLE_SUPER_ADMIN")) {
        setSuccessMessage("Connexion réussie. Choisissez votre espace d’administration.");
        setIsSuperAdminModalOpen(true);
      } else {
        setSuccessMessage("Connexion réussie. Ouverture de votre espace…");
        window.setTimeout(() => router.replace("/admin/profile"), 700);
      }
    } catch (error) {
      console.error("Authentication request failed.", error);
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : "Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.",
      );
    } finally {
      setLoading(false);
    }
  };

  const renderPasswordField = (confirm = false) => {
    const isNewPassword = isRegister || isResetPassword;
    const label = confirm
      ? isResetPassword
        ? "Confirmer le nouveau mot de passe"
        : "Confirmer le mot de passe"
      : isResetPassword
        ? "Nouveau mot de passe"
        : "Mot de passe";
    const value = isResetPassword
      ? confirm
        ? confirmNewPassword
        : newPassword
      : confirm
        ? confirmPassword
        : password;

    return (
      <TextField
        label={label}
        type={(confirm ? showConfirmPassword : showPassword) ? "text" : "password"}
        required
        fullWidth
        autoComplete={confirm || isNewPassword ? "new-password" : "current-password"}
        value={value}
        onChange={(event) => {
          if (isResetPassword) {
            if (confirm) {
              setConfirmNewPassword(event.target.value);
            } else {
              setNewPassword(event.target.value);
            }
          } else if (confirm) {
            setConfirmPassword(event.target.value);
          } else {
            setPassword(event.target.value);
          }
        }}
        sx={inputSx}
        slotProps={{
          htmlInput: {
            "aria-label": label,
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LockOutlined fontSize="small" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label={
                  (confirm ? showConfirmPassword : showPassword)
                    ? "Masquer le mot de passe"
                    : "Afficher le mot de passe"
                }
                onClick={() =>
                  confirm
                    ? setShowConfirmPassword((visible) => !visible)
                    : setShowPassword((visible) => !visible)
                }
                edge="end"
              >
                {(confirm ? showConfirmPassword : showPassword) ? (
                  <VisibilityOffOutlined fontSize="small" />
                ) : (
                  <VisibilityOutlined fontSize="small" />
                )}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
    );
  };

  const renderRegistrationStep = () => {
    if (step === 1) {
      return (
        <Stack spacing={2}>
          <TextField
            label="Adresse e-mail"
            type="email"
            required
            fullWidth
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            sx={inputSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Typography sx={{ color: "text.secondary", fontSize: 14 }}>@</Typography>
                </InputAdornment>
              ),
            }}
          />
          {renderPasswordField()}
          {renderPasswordField(true)}
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            Utilisez au moins 12 caractères pour votre mot de passe.
          </Typography>
        </Stack>
      );
    }

    if (step === 2) {
      return (
        <Stack spacing={2.5}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Prénom"
              required
              fullWidth
              autoComplete="given-name"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              sx={inputSx}
            />
            <TextField
              label="Nom"
              required
              fullWidth
              autoComplete="family-name"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              sx={inputSx}
            />
          </Stack>
          <FormControl>
            <FormLabel
              id="business-status-label"
              sx={{ mb: 1, color: "text.primary", fontWeight: 700 }}
            >
              Quel est le statut de votre activité ?
            </FormLabel>
            <RadioGroup
              aria-labelledby="business-status-label"
              value={statut}
              onChange={(event) => setStatut(event.target.value)}
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1,
              }}
            >
              {businessStatuses.map(({ value, label }) => (
                <Paper
                  component="label"
                  key={value}
                  variant="outlined"
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    px: 1,
                    borderRadius: 2,
                    cursor: "pointer",
                    borderColor: statut === value ? "primary.main" : "divider",
                    backgroundColor:
                      statut === value
                        ? dark
                          ? "rgba(89,103,232,.16)"
                          : "rgba(89,103,232,.06)"
                        : "transparent",
                  }}
                >
                  <FormControlLabel
                    value={value}
                    control={<Radio size="small" />}
                    label={label}
                    sx={{ m: 0, py: 0.4, width: "100%" }}
                  />
                </Paper>
              ))}
            </RadioGroup>
          </FormControl>
        </Stack>
      );
    }

    return (
      <Stack spacing={2}>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          Quelques informations pour compléter votre profil professionnel.
        </Typography>
        {statut === "free-lance" && (
          <TextField
            label="Numéro SIREN"
            required
            fullWidth
            value={siren}
            onChange={(event) => setSiren(event.target.value)}
            sx={inputSx}
          />
        )}
        {statut === "EI" && (
          <TextField
            label="Numéro SIRET"
            required
            fullWidth
            value={siret}
            onChange={(event) => setSiret(event.target.value)}
            sx={inputSx}
          />
        )}
        {(statut === "SARL" || statut === "SASU") && (
          <>
            <TextField
              label="Numéro RCS"
              required
              fullWidth
              value={numRcs}
              onChange={(event) => setNumRcs(event.target.value)}
              sx={inputSx}
            />
            <TextField
              label="Capital social"
              required
              fullWidth
              value={capitalSocial}
              onChange={(event) => setCapitalSocial(event.target.value)}
              sx={inputSx}
            />
          </>
        )}
        <FormControlLabel
          control={
            <Checkbox
              checked={acceptTerms}
              onChange={(event) => setAcceptTerms(event.target.checked)}
            />
          }
          label={
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              J’accepte les conditions générales d’utilisation.
            </Typography>
          }
        />
      </Stack>
    );
  };

  const titleColor = dark ? "#f5f7ff" : "#18243b";
  const mutedColor = dark ? "#b3bfd2" : "#63718a";

  return (
    <Box
      component="main"
      sx={{
        py: { xs: 5, md: 8 },
        px: 2,
        background: dark
          ? "radial-gradient(ellipse at 18% 15%, rgba(84,98,227,.2), transparent 38%), #0c1424"
          : "radial-gradient(ellipse at 18% 15%, rgba(113,131,255,.13), transparent 38%), #f6f8fc",
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 1120,
          mx: "auto",
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "0.95fr 1.05fr" },
          gap: { xs: 4, md: 7 },
          alignItems: "center",
        }}
      >
        <Box sx={{ px: { xs: 0, md: 2 } }}>
          <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 3 }}>
            <Box
              sx={{
                display: "grid",
                placeItems: "center",
                width: 44,
                height: 44,
                borderRadius: 2.5,
                color: "#fff",
                background: "linear-gradient(135deg, #6674f3, #4553d2)",
              }}
            >
              <ReceiptLongRounded />
            </Box>
            <Typography variant="h6" fontWeight={850} letterSpacing="-.04em" sx={{ color: titleColor }}>
              Invoicy
            </Typography>
          </Stack>
          <Typography
            component="h1"
            sx={{
              maxWidth: 540,
              fontSize: { xs: "2.25rem", sm: "2.8rem", md: "3.25rem" },
              lineHeight: 1.1,
              letterSpacing: "-.05em",
              fontWeight: 820,
              color: titleColor,
            }}
          >
            {isResetPassword
              ? "Choisissez un nouveau mot de passe."
              : isForgotPassword
                ? "Retrouvez l’accès à votre espace."
                : isRegister
                  ? "Votre activité mérite un espace clair."
                  : "Ravi de vous revoir."}
          </Typography>
          <Typography sx={{ mt: 2, maxWidth: 500, fontSize: "1.05rem", lineHeight: 1.8, color: mutedColor }}>
            {isResetPassword
              ? "Définissez un nouveau mot de passe pour sécuriser votre compte Invoicy."
              : isForgotPassword
                ? "Indiquez l’adresse e-mail de votre compte. Nous vous enverrons un lien de réinitialisation si elle correspond à un compte."
                : isRegister
                  ? "Créez votre espace Invoicy pour organiser vos clients et garder vos factures sous contrôle."
                  : "Connectez-vous pour retrouver vos clients, vos factures et leur suivi au même endroit."}
          </Typography>
          <Stack spacing={1.7} sx={{ mt: 4 }}>
            {[
              "Une vue claire sur vos factures",
              "Des informations client à portée de main",
              "Un suivi de paiement plus simple",
            ].map((item) => (
              <Stack key={item} direction="row" spacing={1.2} alignItems="center">
                <CheckCircleRounded sx={{ color: "#13a985", fontSize: 21 }} />
                <Typography variant="body2" sx={{ color: mutedColor, fontWeight: 600 }}>
                  {item}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 510,
            justifySelf: { xs: "center", md: "end" },
            p: { xs: 2.5, sm: 4 },
            borderRadius: 5,
            backgroundColor: dark ? "#172238" : "#fff",
            border: `1px solid ${dark ? "rgba(255,255,255,.1)" : "#e8edf5"}`,
            boxShadow: dark
              ? "0 25px 70px rgba(0,0,0,.25)"
              : "0 25px 70px rgba(38,54,91,.09)",
          }}
        >
          <Box sx={{ mb: 3 }}>
            <Typography component="h2" variant="h4" fontWeight={800} letterSpacing="-.04em" sx={{ color: titleColor }}>
              {isResetPassword
                ? "Nouveau mot de passe"
                : isForgotPassword
                  ? "Mot de passe oublié ?"
                  : isRegister
                    ? "Créer un compte"
                    : "Connexion"}
            </Typography>
            <Typography sx={{ mt: 0.8, color: mutedColor }}>
              {isResetPassword
                ? "Choisissez un mot de passe robuste."
                : isForgotPassword
                  ? "Nous vous aiderons à retrouver l’accès à votre compte."
                  : isRegister
                    ? "Quelques étapes pour préparer votre espace."
                    : "Saisissez vos identifiants pour continuer."}
            </Typography>
          </Box>

          {isRegister && (
            <Box sx={{ mb: 3 }}>
              <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                {["Compte", "Profil", "Activité"].map((label, index) => (
                  <Typography
                    key={label}
                    variant="caption"
                    fontWeight={index + 1 === step ? 750 : 550}
                    sx={{ color: index + 1 <= step ? "#5967e8" : mutedColor }}
                  >
                    {String(index + 1).padStart(2, "0")} {label}
                  </Typography>
                ))}
              </Stack>
              <Box
                role="progressbar"
                aria-label={`Étape ${step} sur 3`}
                aria-valuemin={1}
                aria-valuemax={3}
                aria-valuenow={step}
                sx={{
                  height: 6,
                  borderRadius: 99,
                  overflow: "hidden",
                  backgroundColor: dark ? "#29354a" : "#e9edf5",
                  "&::after": {
                    content: '""',
                    display: "block",
                    width: `${(step / 3) * 100}%`,
                    height: "100%",
                    borderRadius: 99,
                    background: "linear-gradient(90deg, #5967e8, #13a985)",
                    transition: "width .25s ease",
                  },
                }}
              />
            </Box>
          )}

          {errorMessage && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2.5 }}>
              {errorMessage}
            </Alert>
          )}
          {successMessage && (
            <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2.5 }}>
              {successMessage}
            </Alert>
          )}

          <form
            aria-label={
              isResetPassword
                ? "Formulaire de réinitialisation du mot de passe"
                : isForgotPassword
                  ? "Formulaire de récupération du mot de passe"
                  : isRegister
                    ? "Formulaire d’inscription"
                    : "Formulaire de connexion"
            }
            onSubmit={handleSubmit}
          >
            {isRegister ? (
              renderRegistrationStep()
            ) : isResetPassword ? (
              <Stack spacing={2}>
                {renderPasswordField()}
                {renderPasswordField(true)}
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  12 caractères minimum, avec une majuscule, une minuscule, un chiffre et un
                  caractère spécial.
                </Typography>
              </Stack>
            ) : isForgotPassword ? (
              <TextField
                label="Adresse e-mail"
                type="email"
                required
                fullWidth
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                sx={inputSx}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Typography sx={{ color: "text.secondary", fontSize: 14 }}>@</Typography>
                    </InputAdornment>
                  ),
                }}
              />
            ) : (
              <Stack spacing={2}>
                <TextField
                  label="Adresse e-mail"
                  type="email"
                  required
                  fullWidth
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  sx={inputSx}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Typography sx={{ color: "text.secondary", fontSize: 14 }}>@</Typography>
                      </InputAdornment>
                    ),
                  }}
                />
                {renderPasswordField()}
              </Stack>
            )}

            {!isRegister && !isForgotPassword && !isResetPassword && (
              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
                <Button
                  type="button"
                  onClick={() => {
                    clearFeedback();
                    setIsForgotPassword(true);
                  }}
                  sx={{ p: 0, color: "#5967e8", fontWeight: 700, textTransform: "none" }}
                >
                  Mot de passe oublié ?
                </Button>
              </Box>
            )}

            {isRegister ? (
              <Stack direction="row" justifyContent="space-between" spacing={1.5} sx={{ mt: 3 }}>
                {step > 1 ? (
                  <Button
                    type="button"
                    onClick={previousStep}
                    startIcon={<ArrowBackRounded />}
                    sx={{ color: mutedColor, textTransform: "none", fontWeight: 700 }}
                  >
                    Retour
                  </Button>
                ) : (
                  <Box />
                )}
                {step < 3 ? (
                  <Button
                    type="button"
                    onClick={nextStep}
                    variant="contained"
                    endIcon={<ArrowForwardRounded />}
                    sx={{
                      minHeight: 48,
                      px: 2.5,
                      borderRadius: 2.5,
                      textTransform: "none",
                      fontWeight: 750,
                      background: "linear-gradient(100deg, #5967e8, #4655d3)",
                    }}
                  >
                    Continuer
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    sx={{
                      minHeight: 48,
                      px: 2.5,
                      borderRadius: 2.5,
                      textTransform: "none",
                      fontWeight: 750,
                      background: "linear-gradient(100deg, #5967e8, #4655d3)",
                    }}
                  >
                    {loading ? <CircularProgress size={22} color="inherit" /> : "Créer mon compte"}
                  </Button>
                )}
              </Stack>
            ) : (
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={loading}
                endIcon={!loading && <ArrowForwardRounded />}
                sx={{
                  mt: 3,
                  minHeight: 52,
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontSize: "1rem",
                  fontWeight: 750,
                  background: "linear-gradient(100deg, #5967e8, #4655d3)",
                  boxShadow: "0 10px 22px rgba(81,96,220,.2)",
                }}
              >
                {loading ? (
                  <CircularProgress size={22} color="inherit" />
                ) : isResetPassword ? (
                  "Modifier mon mot de passe"
                ) : isForgotPassword ? (
                  "Envoyer le lien"
                ) : (
                  "Se connecter"
                )}
              </Button>
            )}
          </form>

          <Divider sx={{ my: 2.5 }} />
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={0.5}
            alignItems="center"
            justifyContent="center"
          >
            <Typography variant="body2" sx={{ color: mutedColor }}>
              {isForgotPassword || isResetPassword
                ? "Vous vous souvenez de votre mot de passe ?"
                : isRegister
                  ? "Vous avez déjà un compte ?"
                  : "Vous découvrez Invoicy ?"}
            </Typography>
            <Button
              onClick={() => {
                if (isForgotPassword || isResetPassword) {
                  setIsForgotPassword(false);
                  setResetToken(null);
                  window.history.replaceState({}, "", window.location.pathname);
                  clearFeedback();
                } else {
                  toggleMode();
                }
              }}
              disabled={loading}
              sx={{
                py: 0.5,
                color: "#5967e8",
                fontWeight: 750,
                textTransform: "none",
              }}
            >
              {isForgotPassword || isResetPassword
                ? "Retour à la connexion"
                : isRegister
                  ? "Se connecter"
                  : "Créer un compte"}
            </Button>
          </Stack>
        </Paper>
      </Box>

      <Dialog
        open={isSuperAdminModalOpen}
        onClose={() => setIsSuperAdminModalOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ textAlign: "center", fontWeight: 800 }}>
          Bienvenue, administrateur
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2.5, textAlign: "center", color: "text.secondary" }}>
            Choisissez l’espace à ouvrir.
          </Typography>
          <Stack spacing={1.5}>
            <Button
              onClick={() => router.push("/admin/dashboard")}
              variant="contained"
              fullWidth
              sx={{ py: 1.3, borderRadius: 2.5, textTransform: "none", fontWeight: 700 }}
            >
              Tableau de bord
            </Button>
            <Button
              onClick={() => router.push(process.env.URL_ADMIN || "/admin")}
              variant="outlined"
              fullWidth
              sx={{ py: 1.3, borderRadius: 2.5, textTransform: "none", fontWeight: 700 }}
            >
              Espace d’administration
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default ConnectComponent;
