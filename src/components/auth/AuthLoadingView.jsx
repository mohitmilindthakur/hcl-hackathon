import { Box, CircularProgress } from "@mui/material";

/**
 * Full-viewport loading indicator shown while validating an existing session.
 */
export default function AuthLoadingView() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <CircularProgress aria-label="Checking authentication" />
    </Box>
  );
}
