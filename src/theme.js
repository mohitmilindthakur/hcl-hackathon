import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#16382C",
      dark: "#0E241C",
      contrastText: "#F7F3EA",
    },
    secondary: {
      main: "#C6A15B",
      contrastText: "#1A241E",
    },
    background: {
      default: "#F3EFE6",
      paper: "#FFFCF7",
    },
    text: {
      primary: "#1C2420",
      secondary: "#5C675F",
    },
    divider: "#E4DCCE",
    error: {
      main: "#8E3B32",
    },
    success: {
      main: "#1C6B45",
    },
  },
  typography: {
    fontFamily: '"Outfit", "Segoe UI", sans-serif',
    h1: {
      fontFamily: '"Fraunces", Georgia, serif',
      fontWeight: 560,
      letterSpacing: "-0.03em",
    },
    h2: {
      fontFamily: '"Fraunces", Georgia, serif',
      fontWeight: 560,
      letterSpacing: "-0.02em",
    },
    h3: {
      fontFamily: '"Fraunces", Georgia, serif',
      fontWeight: 560,
    },
    button: {
      fontWeight: 600,
      letterSpacing: 0,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#F3EFE6",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          borderRadius: 10,
          boxShadow: "none",
        },
        contained: {
          boxShadow: "none",
          "&:hover": {
            boxShadow: "none",
          },
        },
        containedPrimary: {
          "&:hover": {
            backgroundColor: "#0E241C",
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: "#FFFCF7",
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#C6A15B",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#16382C",
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
  },
});

export default theme;
