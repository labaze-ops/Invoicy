'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, CircularProgress, Drawer, Modal, Typography } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import useAuth from '@/hooks/useAuth';
import { apiRequest } from '@/hooks/admin/api';
import { useColorMode } from '@/context/ColorModeContext';
import AdminSidebar from './AdminSidebar';
import AdminTopBar from './AdminTopBar';
import useAdminBadges from './useAdminBadges';
import { createAdminTheme, SIDEBAR_COLLAPSED_WIDTH, SIDEBAR_WIDTH } from './adminTheme';

const COLLAPSE_STORAGE_KEY = 'admin-sidebar-collapsed';

export default function AdminShell({ children }: { children: ReactNode }) {
  const { isAuthenticated, tokenExpired, userData, loading } = useAuth();
  const { mode } = useColorMode();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const badges = useAdminBadges(isAuthenticated);
  const [fullName, setFullName] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    apiRequest<{ firstname?: string; lastname?: string }>('/user/profile')
      .then(p => setFullName([p.firstname, p.lastname].filter(Boolean).join(' ')))
      .catch(() => setFullName(''));
  }, [isAuthenticated]);

  useEffect(() => {
    setCollapsed(localStorage.getItem(COLLAPSE_STORAGE_KEY) === '1');
  }, []);

  useEffect(() => {
    if ((!loading && !isAuthenticated) || tokenExpired) {
      router.push('/connexion');
    }
  }, [isAuthenticated, loading, tokenExpired, router]);

  const toggleCollapsed = () => {
    setCollapsed(prev => {
      localStorage.setItem(COLLAPSE_STORAGE_KEY, prev ? '0' : '1');
      return !prev;
    });
  };

  const handleLogout = async () => {
    try {
      await fetch(`${process.env.API_URL}/logout`, { method: 'POST', credentials: 'include' });
      localStorage.removeItem('token');
      router.push('/connexion');
    } catch (error) {
      console.error('Erreur réseau pendant le logout :', error);
    }
  };

  const user = userData
    ? { name: fullName || userData.email, email: userData.email }
    : undefined;

  const width = collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH;

  return (
    <ThemeProvider theme={createAdminTheme(mode)}>
      {loading ? (
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ display: 'flex', minHeight: '100vh', position: 'relative', zIndex: 2 }}>
          {/* Sidebar bureau */}
          <Drawer
            variant="permanent"
            sx={{
              display: { xs: 'none', md: 'block' },
              width,
              flexShrink: 0,
              transition: 'width 0.25s ease',
              '& .MuiDrawer-paper': { width, border: 0, overflowX: 'hidden', transition: 'width 0.25s ease' },
            }}
          >
            <AdminSidebar
              collapsed={collapsed}
              onToggleCollapse={toggleCollapsed}
              onLogout={handleLogout}
              badges={badges}
              user={user}
            />
          </Drawer>

          {/* Sidebar mobile */}
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{
              display: { xs: 'block', md: 'none' },
              '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH, border: 0 },
            }}
          >
            <AdminSidebar
              collapsed={false}
              onNavigate={() => setMobileOpen(false)}
              onLogout={handleLogout}
              badges={badges}
              user={user}
            />
          </Drawer>

          {/* Contenu */}
          <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
            <AdminTopBar onOpenMenu={() => setMobileOpen(true)} onLogout={handleLogout} user={user} />
            <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3.5 }, maxWidth: 1480, width: '100%', mx: 'auto' }}>
              {children}
            </Box>
          </Box>
        </Box>
      )}

      <Modal open={tokenExpired} onClose={() => {}} aria-labelledby="token-expired-title">
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 3,
            textAlign: 'center',
            maxWidth: 380,
            width: '90%',
          }}
        >
          <Typography id="token-expired-title" variant="h6" sx={{ mb: 1 }}>
            Votre session a expiré
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Veuillez vous reconnecter pour continuer.
          </Typography>
          <Button variant="contained" onClick={() => router.push('/connexion')}>
            Revenir à la connexion
          </Button>
        </Box>
      </Modal>
    </ThemeProvider>
  );
}
