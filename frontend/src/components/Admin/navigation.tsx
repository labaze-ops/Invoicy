import type { ReactNode } from 'react';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';

export type BadgeKey = 'overdueInvoices' | 'pendingReminders' | 'clientsWithoutEmail';

export interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
  badge?: BadgeKey;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const navSections: NavSection[] = [
  {
    title: 'Pilotage',
    items: [
      {
        label: 'Tableau de bord',
        href: '/admin/dashboard',
        icon: <DashboardRoundedIcon />,
        title: 'Tableau de bord',
        subtitle: "Vue d'ensemble de votre activité de facturation",
      },
      {
        label: 'Factures',
        href: '/admin/invoices',
        icon: <ReceiptLongRoundedIcon />,
        title: 'Factures',
        subtitle: 'Créez, modifiez et suivez toutes vos factures',
        badge: 'overdueInvoices',
      },
      {
        label: 'Clients',
        href: '/admin/clients',
        icon: <PeopleAltRoundedIcon />,
        title: 'Clients',
        subtitle: 'Vos clients et leurs coordonnées, utilisées pour les relances automatiques',
        badge: 'clientsWithoutEmail',
      },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      {
        label: 'Analyse IA',
        href: '/admin/analyse-ia',
        icon: <AutoAwesomeRoundedIcon />,
        title: 'Analyse IA',
        subtitle: 'Risque de paiement, prédictions et recommandations',
      },
      {
        label: 'Rappels',
        href: '/admin/rappels',
        icon: <NotificationsActiveRoundedIcon />,
        title: 'Rappels',
        subtitle: 'Relances automatiques avant et après échéance',
        badge: 'pendingReminders',
      },
    ],
  },
  {
    title: 'Compte',
    items: [
      {
        label: 'Mon profil',
        href: '/admin/profile',
        icon: <PersonRoundedIcon />,
        title: 'Mon profil',
        subtitle: 'Vos informations personnelles et professionnelles',
      },
    ],
  },
];

export const allNavItems = navSections.flatMap(section => section.items);

export const findNavItem = (pathname: string) =>
  allNavItems.find(item => pathname === item.href || pathname.startsWith(`${item.href}/`));
