'use client';

import { useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { useColorMode } from '@/context/ColorModeContext';
import ToggleColorMode from '@/components/Toggle/ToggleColorMode';
import { findNavItem } from './navigation';
import { TOPBAR_HEIGHT } from './adminTheme';

interface AdminTopBarProps {
  onOpenMenu: () => void;
  onLogout: () => void;
  user?: { name: string; email?: string };
}

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('') || '?';

export default function AdminTopBar({ onOpenMenu, onLogout, user }: AdminTopBarProps) {
  const pathname = usePathname();
  const { mode, toggleColorMode } = useColorMode();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const current = findNavItem(pathname);

  const openMenu = (event: MouseEvent<HTMLElement>) => setAnchor(event.currentTarget);
  const closeMenu = () => setAnchor(null);

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        height: TOPBAR_HEIGHT,
        px: { xs: 1.5, md: 3 },
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        backgroundColor: 'rgba(255,255,255,0.78)',
        backdropFilter: 'blur(14px)',
        borderBottom: '1px solid rgba(27,37,89,0.06)',
      }}
    >
      <IconButton
        onClick={onOpenMenu}
        aria-label="Ouvrir le menu"
        sx={{ display: { md: 'none' }, color: 'text.primary' }}
      >
        <MenuRoundedIcon />
      </IconButton>

      <Breadcrumbs aria-label="Fil d'Ariane" sx={{ flexGrow: 1, '& .MuiBreadcrumbs-li': { fontSize: 14 } }}>
        <Typography component={Link} href="/admin/dashboard" color="text.secondary" sx={{ fontSize: 14 }}>
          Espace pro
        </Typography>
        <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 14 }}>
          {current?.label ?? 'Admin'}
        </Typography>
      </Breadcrumbs>

      <Stack direction="row" alignItems="center" spacing={1}>
        <Button
          component={Link}
          href="/admin/invoices?new=1"
          variant="contained"
          startIcon={<AddRoundedIcon />}
          sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
        >
          Nouvelle facture
        </Button>
        <Tooltip title="Nouvelle facture">
          <IconButton
            component={Link}
            href="/admin/invoices?new=1"
            color="primary"
            aria-label="Nouvelle facture"
            sx={{ display: { sm: 'none' } }}
          >
            <AddRoundedIcon />
          </IconButton>
        </Tooltip>

        <ToggleColorMode mode={mode} toggleColorMode={toggleColorMode} sx={{ color: 'text.secondary' }} />

        <Tooltip title="Mon compte">
          <IconButton onClick={openMenu} size="small" aria-label="Menu du compte">
            <Avatar
              sx={{
                width: 36,
                height: 36,
                fontSize: 14,
                fontWeight: 700,
                background: 'linear-gradient(135deg, #5b7cff 0%, #b5179e 100%)',
              }}
            >
              {user ? initials(user.name) : '?'}
            </Avatar>
          </IconButton>
        </Tooltip>

        <Menu
          anchorEl={anchor}
          open={Boolean(anchor)}
          onClose={closeMenu}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          slotProps={{ paper: { sx: { mt: 1, minWidth: 220, borderRadius: 3 } } }}
        >
          {user && (
            <Box sx={{ px: 2, py: 1.25 }}>
              <Typography sx={{ fontWeight: 700 }} noWrap>
                {user.name}
              </Typography>
              {user.email && (
                <Typography variant="body2" color="text.secondary" noWrap>
                  {user.email}
                </Typography>
              )}
            </Box>
          )}
          <Divider />
          <MenuItem component={Link} href="/admin/profile" onClick={closeMenu}>
            <ListItemIcon>
              <PersonRoundedIcon fontSize="small" />
            </ListItemIcon>
            Mon profil
          </MenuItem>
          <MenuItem
            onClick={() => {
              closeMenu();
              onLogout();
            }}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon sx={{ color: 'inherit' }}>
              <LogoutRoundedIcon fontSize="small" />
            </ListItemIcon>
            Déconnexion
          </MenuItem>
        </Menu>
      </Stack>
    </Box>
  );
}
