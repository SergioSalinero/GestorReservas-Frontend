"use client";

import React from "react";
import {
  Typography,
  Box,
} from "@mui/material";


export default function Footer() {
  
  return (
    <Box sx={{ mt: 'auto', py: 3, textAlign: 'center', backgroundColor: '#f5f5f5' }}>
            <Typography variant="caption" sx={{ fontSize: '12px' }}>
              © 2026 ReservIA. Todos los derechos reservados.
            </Typography>
          </Box>
  );
}