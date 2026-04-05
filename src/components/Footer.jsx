import React from 'react';
import { Box, Container, Typography, Link, Grid } from '@mui/material';

const Footer = () => {
  return (
    <Box component="footer" sx={{ backgroundColor: '#0f172a', color: '#cbd5e1', py: 6, mt: 8 }}>
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
              MalwareDetect
            </Typography>
            <Typography variant="body2">
              Advanced Android malware detection using Few‑Shot Learning and Siamese networks.
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
              Quick Links
            </Typography>
            <Link href="/" color="inherit" display="block" sx={{ mb: 1 }}>Home</Link>
            <Link href="/about" color="inherit" display="block" sx={{ mb: 1 }}>About</Link>
            <Link href="/contact" color="inherit" display="block" sx={{ mb: 1 }}>Contact</Link>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
              Resources
            </Typography>
            <Link href="#" color="inherit" display="block" sx={{ mb: 1 }}>Documentation</Link>
            <Link href="#" color="inherit" display="block" sx={{ mb: 1 }}>API Reference</Link>
            <Link href="#" color="inherit" display="block">GitHub</Link>
          </Grid>
        </Grid>
        <Typography variant="body2" align="center" sx={{ mt: 5, pt: 3, borderTop: '1px solid #334155' }}>
          © {new Date().getFullYear()} Android Malware Detection System. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;