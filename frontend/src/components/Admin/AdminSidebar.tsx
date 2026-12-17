'use client';

//import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Avatar,
  Badge,
  Box,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { navSections, type BadgeKey } from './navigation';

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  onLogout: () => void;
  badges: Record<BadgeKey, number>;
  user?: { name: string; email?: string };
}

const BADGE_COLORS: Record<BadgeKey, 'error' | 'warning'> = {
  overdueInvoices: 'error',
  pendingReminders: 'warning',
  clientsWithoutEmail: 'warning',
};

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('') || '?';

export default function AdminSidebar({
  collapsed,
  onToggleCollapse,
  onNavigate,
  onLogout,
  badges,
  user,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const initials = (name: string) => {
    return (
      name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0]?.toUpperCase())
        .join('') || '?'
    );
  };


  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        color: '#e8ebff',
        background: 'linear-gradient(180deg, #131a45 0%, #0d1233 55%, #0a0d28 100%)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        overflowX: 'hidden',
      }}
    >
      {/* Marque */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent={collapsed ? 'center' : 'space-between'}
        sx={{ height: 68, px: collapsed ? 1 : 2.5, flexShrink: 0 }}
      >
        {collapsed ? (
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '12px',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 800,
              fontSize: 20,
              color: 'white',
              background: 'linear-gradient(135deg, #5b7cff 0%, #b5179e 100%)',
            }}
          >
            {user ? initials(user.name) : '?'}
          </Box>
        ) : (
          <Link href="/admin/dashboard" onClick={onNavigate} aria-label="Invoicy - tableau de bord">
           
          </Link>
        )}
        {onToggleCollapse && !collapsed && (
          <IconButton
            onClick={onToggleCollapse}
            size="small"
            aria-label="Réduire le menu"
            sx={{ color: 'rgba(255,255,255,0.7)' }}
          >
            <ChevronLeftRoundedIcon />
          </IconButton>
        )}
      </Stack>

      {onToggleCollapse && collapsed && (
        <Box sx={{ display: 'flex', justifyContent: 'center', pb: 1 }}>
          <IconButton
            onClick={onToggleCollapse}
            size="small"
            aria-label="Agrandir le menu"
            sx={{ color: 'rgba(255,255,255,0.7)' }}
          >
            <ChevronRightRoundedIcon />
          </IconButton>
        </Box>
      )}

      {/* Navigation */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: collapsed ? 1 : 1.5, py: 1 }}>
        {navSections.map((section, sectionIndex) => (
          <Box key={section.title} sx={{ mb: 1.5 }}>
            {collapsed ? (
              sectionIndex > 0 && <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', my: 1.5 }} />
            ) : (
              <Typography
                variant="overline"
                sx={{ px: 1.5, color: 'rgba(232,235,255,0.45)', letterSpacing: 1.2, fontWeight: 700 }}
              >
                {section.title}
              </Typography>
            )}

            <List disablePadding sx={{ mt: 0.5 }}>
              {section.items.map(item => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const count = item.badge ? badges[item.badge] : 0;

                return (
                  <Tooltip key={item.href} title={item.label} placement="right" disableHoverListener={!collapsed}>
                    <ListItemButton
                      component={Link}
                      href={item.href}
                      onClick={onNavigate}
                      selected={active}
                      aria-current={active ? 'page' : undefined}
                      sx={{
                        mb: 0.5,
                        borderRadius: '12px',
                        minHeight: 46,
                        px: collapsed ? 0 : 1.5,
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        color: active ? 'white' : 'rgba(232,235,255,0.72)',
                        position: 'relative',
                        transition: 'background 0.2s, color 0.2s',
                        '&:hover': { backgroundColor: 'rgba(255,255,255,0.07)', color: 'white' },
                        '&.Mui-selected': {
                          background: 'linear-gradient(90deg, rgba(91,124,255,0.35) 0%, rgba(181,23,158,0.18) 100%)',
                          '&:hover': { background: 'linear-gradient(90deg, rgba(91,124,255,0.42) 0%, rgba(181,23,158,0.24) 100%)' },
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            left: 0,
                            top: 10,
                            bottom: 10,
                            width: 3,
                            borderRadius: 3,
                            backgroundColor: '#8aa2ff',
                          },
                        },
                      }}
                    >
                      <ListItemIcon sx={{ color: 'inherit', minWidth: collapsed ? 0 : 40, justifyContent: 'center' }}>
                        <Badge
                          color={item.badge ? BADGE_COLORS[item.badge] : 'default'}
                          badgeContent={count}
                          invisible={!collapsed || count === 0}
                          max={99}
                        >
                          {item.icon}
                        </Badge>
                      </ListItemIcon>
                      {!collapsed && (
                        <>
                          <ListItemText
                            primary={item.label}
                            primaryTypographyProps={{ fontWeight: active ? 700 : 500, fontSize: 14.5 }}
                          />
                          {count > 0 && (
                            <Box
                              sx={{
                                minWidth: 22,
                                height: 22,
                                px: 0.75,
                                borderRadius: 11,
                                display: 'grid',
                                placeItems: 'center',
                                fontSize: 12,
                                fontWeight: 700,
                                color: 'white',
                                bgcolor: item.badge === 'overdueInvoices' ? '#e5484d' : '#f5a524',
                              }}
                            >
                              {count > 99 ? '99+' : count}
                            </Box>
                          )}
                        </>
                      )}
                    </ListItemButton>
                  </Tooltip>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      {/* Pied : utilisateur + actions */}
      <Box sx={{ p: collapsed ? 1 : 1.5, borderTop: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>
        {user && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={collapsed ? 0 : 1.5}
            justifyContent={collapsed ? 'center' : 'flex-start'}
            sx={{
              p: collapsed ? 0.5 : 1.25,
              mb: 1,
              borderRadius: '14px',
              backgroundColor: 'rgba(255,255,255,0.05)',
            }}
          >
            <Tooltip title={user.name} placement="right" disableHoverListener={!collapsed}>
              <Avatar
                sx={{
                  width: 38,
                  height: 38,
                  fontSize: 15,
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #5b7cff 0%, #b5179e 100%)',
                }}
              >
                {initials(user.name)}
              </Avatar>
            </Tooltip>
            {!collapsed && (
              <Box sx={{ minWidth: 0 }}>
                <Typography noWrap sx={{ fontWeight: 700, fontSize: 14, color: 'white' }}>
                  {user.name}
                </Typography>
                {user.email && (
                  <Typography noWrap sx={{ fontSize: 12, color: 'rgba(232,235,255,0.55)' }}>
                    {user.email}
                  </Typography>
                )}
              </Box>
            )}
          </Stack>
        )}

        <List disablePadding>
          <Tooltip title="Retour au site" placement="right" disableHoverListener={!collapsed}>
            <ListItemButton
              component={Link}
              href="/"
              sx={{
                borderRadius: '12px',
                minHeight: 42,
                px: collapsed ? 0 : 1.5,
                justifyContent: collapsed ? 'center' : 'flex-start',
                color: 'rgba(232,235,255,0.72)',
                '&:hover': { backgroundColor: 'rgba(255,255,255,0.07)', color: 'white' },
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: collapsed ? 0 : 40, justifyContent: 'center' }}>
                <HomeRoundedIcon />
              </ListItemIcon>
              {!collapsed && <ListItemText primary="Retour au site" primaryTypographyProps={{ fontSize: 14.5 }} />}
            </ListItemButton>
          </Tooltip>
          <Tooltip title="Déconnexion" placement="right" disableHoverListener={!collapsed}>
            <ListItemButton
              onClick={onLogout}
              sx={{
                borderRadius: '12px',
                minHeight: 42,
                px: collapsed ? 0 : 1.5,
                justifyContent: collapsed ? 'center' : 'flex-start',
                color: 'rgba(255,150,150,0.9)',
                '&:hover': { backgroundColor: 'rgba(229,72,77,0.18)', color: '#ff9b9e' },
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: collapsed ? 0 : 40, justifyContent: 'center' }}>
                <LogoutRoundedIcon />
              </ListItemIcon>
              {!collapsed && <ListItemText primary="Déconnexion" primaryTypographyProps={{ fontSize: 14.5 }} />}
            </ListItemButton>
          </Tooltip>
        </List>
      </Box>
    </Box>
  );
}
