'use client';

import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { useColorMode } from '@/context/ColorModeContext';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export default function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  const { mode } = useColorMode();
  const dark = mode === 'dark';

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      spacing={2}
      sx={{ mb: 3 }}
    >
      <Box>
        <Typography variant="h4" component="h1" sx={{ color: dark ? '#fff' : '#1b2559', fontSize: { xs: 26, md: 32 } }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography sx={{ mt: 0.5, color: dark ? 'rgba(255,255,255,0.72)' : '#5f6b8a' }}>{subtitle}</Typography>
        )}
      </Box>
      {actions && <Box sx={{ flexShrink: 0 }}>{actions}</Box>}
    </Stack>
  );
}
