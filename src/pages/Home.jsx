import React from 'react';
import HeroBanner from '../components/HeroBanner';
import { Container, Grid, Typography, Paper, Box } from '@mui/material'; // Box import karna hai

const features = [
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-blue-400">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: 'Save Analysts Time',
    desc: 'Automatically classify APKs with high accuracy.'
  },
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-yellow-400">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
      </svg>
    ),
    title: 'Improve Incident Response',
    desc: 'Real‑time predictions for rapid action.'
  },
  {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-green-400">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
    title: 'Customize Reporting on Response',
    desc: 'Extensive, fully customizable reporting.'
  },
];

const Home = () => {
  return (
    <>
      <HeroBanner />

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h2" align="center" sx={{ mb: 6, fontWeight: 600, color: 'white' }}>
          Why Choose Our System?
        </Typography>
        <Grid container spacing={4}>
          {features.map((feature, idx) => (
            <Grid item xs={12} md={4} key={idx}>
              <Paper elevation={0} sx={{ p: 4, textAlign: 'center', height: '100%', borderRadius: 4, backgroundColor: '#ffffff', transition: '0.3s', '&:hover': { boxShadow: 3 } }}>
                {/* Icon container with zoom effect */}
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2, transition: 'transform 0.3s', '&:hover': { transform: 'scale(1.1)' } }}>
                  {feature.icon}
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>{feature.title}</Typography>
                <Typography color="text.secondary">{feature.desc}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* How It Works (simple) */}
      <Container maxWidth="lg" sx={{ py: 6, backgroundColor: '#f8fafc', borderRadius: 4, mb: 6 }}>
        <Typography variant="h2" align="center" sx={{ mb: 4, fontWeight: 600 }}>
          How It Works
        </Typography>
        <Grid container spacing={3}>
          {['Upload APK', 'Extract DEX → Grayscale', 'Siamese Network Embedding', 'Compare & Predict'].map((step, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Paper elevation={0} sx={{ p: 3, textAlign: 'center', backgroundColor: 'white' }}>
                <Typography variant="h3" sx={{ fontSize: '2rem', color: 'primary.main', fontWeight: 700 }}>{i + 1}</Typography>
                <Typography variant="body1">{step}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
};

export default Home;