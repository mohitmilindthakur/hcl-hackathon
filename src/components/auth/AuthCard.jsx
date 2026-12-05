import { Box, Paper, Typography } from "@mui/material";

/**
 * Shared card container for authentication forms.
 */
export default function AuthCard({ title, subtitle, footer, children }) {
  return (
    <Paper
      elevation={3}
      sx={{
        width: "100%",
        maxWidth: 440,
        p: { xs: 3, sm: 4 },
        borderRadius: 3,
      }}
    >
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" component="h1" fontWeight={700} gutterBottom>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>

      {children}

      {footer && (
        <Box sx={{ mt: 3, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            {footer}
          </Typography>
        </Box>
      )}
    </Paper>
  );
}
