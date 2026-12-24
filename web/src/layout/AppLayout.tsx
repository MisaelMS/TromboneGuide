import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { Button, Drawer, Flex, Grid, Layout, Menu, Tag, theme, type MenuProps } from 'antd';
import { MenuOutlined, SoundFilled } from '@ant-design/icons';
import { NAV_ITEMS } from '../navigation';

const menuItems: MenuProps['items'] = NAV_ITEMS.map((item) => ({
  key: item.path,
  icon: item.icon,
  label: item.soon ? (
    <Flex gap={8} align="center" component="span" style={{ display: 'inline-flex' }}>
      {item.label}
      <Tag color="gold" style={{ marginInlineEnd: 0 }}>
        Em breve
      </Tag>
    </Flex>
  ) : (
    item.label
  ),
}));

/** Estrutura comum: topo com logo e menu (horizontal no PC, gaveta no celular). */
export function AppLayout() {
  const { token } = theme.useToken();
  const screens = Grid.useBreakpoint();
  const isDesktop = !!screens.md;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const go: MenuProps['onClick'] = ({ key }) => {
    setDrawerOpen(false);
    navigate(key);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          paddingInline: 16,
          background: token.colorBgContainer,
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        {!isDesktop && (
          <Button
            type="text"
            size="large"
            icon={<MenuOutlined />}
            aria-label="Abrir menu"
            onClick={() => setDrawerOpen(true)}
          />
        )}
        <Link
          to="/"
          style={{ display: 'flex', alignItems: 'center', gap: 8, color: token.colorText, fontWeight: 600, fontSize: 18 }}
        >
          <SoundFilled style={{ color: token.colorPrimary }} />
          TromboneGuide
        </Link>
        {isDesktop && (
          <Menu
            mode="horizontal"
            selectedKeys={[pathname]}
            items={menuItems}
            onClick={go}
            style={{ flex: 1, minWidth: 0, justifyContent: 'flex-end', background: 'transparent', borderBottom: 'none' }}
          />
        )}
      </Layout.Header>

      <Layout.Content style={{ padding: 16 }}>
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          <Outlet />
        </div>
      </Layout.Content>

      <Drawer
        placement="left"
        size={280}
        title="TromboneGuide"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        styles={{ body: { padding: 0 } }}
      >
        <Menu mode="inline" selectedKeys={[pathname]} items={menuItems} onClick={go} style={{ borderInlineEnd: 'none', background: 'transparent' }}
        />
      </Drawer>
    </Layout>
  );
}
