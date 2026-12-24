import type { ReactNode } from 'react';
import { AudioOutlined, BulbOutlined, HomeOutlined } from '@ant-design/icons';

export interface NavItem {
  path: string;
  label: string;
  icon: ReactNode;
  /** Ainda não desenvolvido: aparece no menu com a marca "Em breve". */
  soon?: boolean;
}

/** Páginas do app, na ordem em que aparecem no menu. */
export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Início', icon: <HomeOutlined /> },
  { path: '/tom', label: 'Descobrir o tom', icon: <AudioOutlined /> },
  { path: '/aprender', label: 'Aprender de cabeça', icon: <BulbOutlined />, soon: true },
];
