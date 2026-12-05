import { Box } from "@mui/material";

export default function Surface({ component = "div", children, sx, ...rest }) {
  return (
    <Box
      component={component}
      {...rest}
      sx={[
        {
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
          boxShadow:
            "0 1px 2px rgba(28, 36, 32, 0.04), 0 12px 32px rgba(28, 36, 32, 0.05)",
        },
        sx,
      ]}
    >
      {children}
    </Box>
  );
}
