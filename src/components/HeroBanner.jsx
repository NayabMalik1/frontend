import React from 'react';
import { Box, Typography, Button, Container, Grid } from '@mui/material';
import { styled } from '@mui/material/styles';

const HeroContainer = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)', // 🔥 nice dark gradient
  color: 'white',
  padding: theme.spacing(10, 0),
  minHeight: '60vh',
  display: 'flex',
  alignItems: 'center',

  [theme.breakpoints.down('md')]: {
    padding: theme.spacing(6, 2),
  },
}));

const HeroBanner = () => {
  const handleGetStarted = () => {
    alert('Upload functionality will be added soon!');
  };

  return (
    <HeroContainer>
      <Container maxWidth="lg" sx={{ px: { xs: 2, md: 6 } }}>
        <Grid container alignItems="center" spacing={4}>

          {/* LEFT SIDE TEXT */}
          <Grid item xs={12} md={6}>

            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '2.3rem', md: '3.3rem' },
                fontWeight: 800,
                mb: 2,
              }}
            >
              Stop Android Malware <br />
              <span style={{ color: '#ffd966' }}>in Real-time</span>
            </Typography>

            <Typography
              variant="h6"
              sx={{
                mb: 4,
                opacity: 0.9,
                lineHeight: 1.6,
              }}
            >
              Few-Shot Learning with ResNet34 Siamese network. Upload any APK,
              get instant family classification, danger score, and similarity analysis.
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleGetStarted}
                sx={{
                  backgroundColor: 'white',
                  color: theme => theme.palette.primary.dark,
                  fontWeight: 600,
                  px: 3,
                  '&:hover': { backgroundColor: '#f0f0f0' },
                }}
              >
                Sign Up for Analysis →
              </Button>

              
            </Box>

          </Grid>

          {/* RIGHT SIDE IMAGE */}
          <Grid
            item
            xs={12}
            md={6}
            sx={{
              display: { xs: 'none', md: 'flex' },
              justifyContent: 'center',
            }}
          >
            <Box
              component="img"
              src="/image/banner.jpg"
              alt="banner"
              sx={{
                width: '100%',
                borderRadius: '20px',
                boxShadow: '0 15px 40px rgba(0,0,0,0.4)',
                transition: '0.3s',
                '&:hover': {
                  transform: 'scale(1.05)',
                },
              }}
            />
          </Grid>

        </Grid>
      </Container>
    </HeroContainer>
  );
};

export default HeroBanner;