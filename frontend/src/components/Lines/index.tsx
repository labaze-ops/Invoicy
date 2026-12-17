"use client";
import { Box, useTheme } from "@mui/material";

const Lines = () => {
  const theme = useTheme();
  const dotColor = theme.palette.mode === "dark" ? "#bc7de8" : "#5978fd";

  return (
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 1,
        pointerEvents: "none",
        opacity: 0.16,
        backgroundImage: `radial-gradient(circle, ${dotColor} 1px, transparent 1.5px)`,
        backgroundSize: "25px 25px",
        maskImage: "linear-gradient(to bottom, black, transparent 82%)",
      }}
    />
  );
};

export default Lines;
