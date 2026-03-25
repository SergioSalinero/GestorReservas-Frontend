"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { POST_LOGIN } from '@/app/utils/config';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Link,
  Divider,
  IconButton,
  InputAdornment,
  CircularProgress,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Person,
  Lock,
  PersonAdd,
  VpnKey,
} from "@mui/icons-material";

import Footer from "@/app/components/Footer";


export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(POST_LOGIN, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username: username, password: password }),
      });

      if (!response.ok) {
        throw new Error("Credenciales inválidas");
      }

      const data = await response.json();

      localStorage.setItem('accessToken', data.token);

      router.push('/ReservationPage');
    } catch (err: any) {
      setError(err.message || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleRegister = () => {
    
  };

  const handleForgotPassword = () => {
    // Placeholder for forgot password functionality
    console.log("Recuperar contraseña clicked");
    // Future: Navigate to password recovery page or show recovery modal
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: '#f1f1f1ff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: { xs: 1, sm: 2 },
      }}
    >
      <Card
        sx={{
          width: { xs: '100%', sm: 480, md: 520 },
          maxWidth: 520,
          backgroundColor: 'white',
          borderRadius: 0,
          boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
          "&:hover": {
            boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)"
          },
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            backgroundColor: '#262627ff',
            color: 'white',
            padding: 1,
            //pt: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, }}>
            <Image 
              src="/Logo-ReservIA.ico" 
              alt="ReservIA Logo" 
              width={110} 
              height={52}
            />
          </Box>
          <Typography
            variant="subtitle1"
            sx={{
              fontSize: { xs: '14px', sm: '16px', md: '18px' },
              opacity: 0.9,
              fontWeight: 400,
              pr: 1,
              mb: 1,
              pt: 1,
            }}
          >
            Sistema de gestión de reservas
          </Typography>
        </Box>

        <CardContent sx={{ padding: { xs: 3, sm: 4 } }}>
          <Typography
            variant="h5"
            component="h2"
            sx={{
              mb: 2,
              fontWeight: 500,
              textAlign: 'left',
              color: '#262627ff'
            }}
          >
            Iniciar Sesión
          </Typography>

          <Box component="form" onSubmit={handleLogin}>
            {error && (
              <Alert
                severity="error"
                sx={{
                  mb: 3,
                  borderRadius: 0,
                  '& .MuiAlert-message': {
                    fontSize: '14px'
                  }
                }}
              >
                {error}
              </Alert>
            )}

            <TextField
              fullWidth
              type="text"
              label="Nombre de usuario"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              variant="outlined"
              sx={{
                mb: 3,
                backgroundColor: 'white',
                '& .MuiInputLabel-root': {
                  color: 'black',
                  fontSize: '14px',
                  '&.Mui-focused': {
                    color: 'black',
                  },
                },
                '& .MuiOutlinedInput-root': {
                  height: { xs: '40px', sm: '45px' },
                  '& fieldset': {
                    borderWidth: '1px',
                    borderRadius: 0,
                    borderColor: 'black',
                  },
                  '&:hover fieldset': {
                    borderWidth: '2px',
                    borderColor: 'black',
                  },
                  '&.Mui-focused fieldset': {
                    borderWidth: '2px',
                    borderColor: 'black',
                  },
                  '& input': {
                    fontSize: '14px',
                    padding: '8px 12px'
                  }
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: '#666', fontSize: '20px' }} />
                    </InputAdornment>
                  ),
                }
              }}
            />

            <TextField
              fullWidth
              type={showPassword ? "text" : "password"}
              label="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              variant="outlined"
              sx={{
                mb: 4,
                backgroundColor: 'white',
                '& .MuiInputLabel-root': {
                  color: 'black',
                  fontSize: '14px',
                  '&.Mui-focused': {
                    color: 'black',
                  },
                },
                '& .MuiOutlinedInput-root': {
                  height: { xs: '40px', sm: '45px' },
                  '& fieldset': {
                    borderWidth: '1px',
                    borderRadius: 0,
                    borderColor: 'black',
                  },
                  '&:hover fieldset': {
                    borderWidth: '2px',
                    borderColor: 'black',
                  },
                  '&.Mui-focused fieldset': {
                    borderWidth: '2px',
                    borderColor: 'black',
                  },
                  '& input': {
                    fontSize: '14px',
                    padding: '8px 12px'
                  }
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: '#666', fontSize: '20px' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleTogglePasswordVisibility}
                        edge="end"
                        sx={{
                          color: '#666',
                          '&:hover': {
                            backgroundColor: 'rgba(0, 0, 0, 0.04)'
                          }
                        }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                height: { xs: 45, sm: 50 },
                backgroundColor: '#262627ff',
                color: 'white',
                fontSize: { xs: '14px', sm: '16px' },
                fontWeight: 600,
                mb: 3,
                borderRadius: 0,
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: '#494950ff',
                },
                '&:disabled': {
                  backgroundColor: '#ccc',
                  color: '#666'
                }
              }}
            >
              {loading ? (
                <CircularProgress size={20} sx={{ color: 'white' }} />
              ) : (
                "Iniciar Sesión"
              )}
            </Button>

            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Link
                component="button"
                type="button"
                variant="body2"
                onClick={() => router.push('/PasswordRecoveryPage')}
                sx={{
                  color: '#262627ff',
                  textDecoration: 'none',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.5,
                  '&:hover': {
                    textDecoration: 'underline',
                    color: '#494950ff'
                  },
                }}
              >
                <VpnKey sx={{ fontSize: 16 }} />
                ¿Olvidaste tu contraseña?
              </Link>
            </Box>
          </Box>

          <Divider sx={{ my: 3, borderColor: '#e0e0e0' }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '12px' }}>
              o
            </Typography>
          </Divider>

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary', fontSize: '14px' }}>
              ¿No tienes una cuenta?
            </Typography>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => router.push('/SignupPage')}
              startIcon={<PersonAdd />}
              sx={{
                height: { xs: 45, sm: 50 },
                fontSize: { xs: '14px', sm: '16px' },
                fontWeight: 500,
                borderColor: '#262627ff',
                color: '#262627ff',
                borderRadius: 0,
                textTransform: 'none',
                borderWidth: '1px',
                '&:hover': {
                  borderWidth: '2px',
                  backgroundColor: '#262627ff',
                  color: 'white',
                  borderColor: '#262627ff',
                },
              }}
            >
              Crear nueva cuenta
            </Button>
          </Box>

        </CardContent>

        <Footer />

      </Card>
    </Box>
  );
}
