/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import IconButton from '@mui/material/IconButton';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Divider from '@mui/material/Divider';
import { styled } from '@mui/material/styles';
import { useCallback, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useLingui } from '@lingui/react/macro';
import { useGetOptionForDirection } from '@/features/theme/services/ThemeCreator.ts';
import { useNavBarContext } from '@/features/navigation-bar/NavbarContext.tsx';
import { useResizeObserver } from '@/base/hooks/useResizeObserver.tsx';
import type { NavbarItem } from '@/features/navigation-bar/NavigationBar.types.ts';
import { NavBarItemMoreGroup } from '@/features/navigation-bar/NavigationBar.types.ts';
import { NavigationBarItem } from '@/features/navigation-bar/components/NavigationBarItem.tsx';

const DrawerHeader = styled('div')(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing(0, 1.5),
    ...theme.mixins.toolbar,
}));

const MIN_WIDTH_COLLAPSED = 72;
const MAX_WIDTH_COLLAPSED = 84;
const MIN_WIDTH_EXTENDED = 236;
const MAX_WIDTH_EXTENDED = 264;

export const DesktopSideBar = ({ navBarItems }: { navBarItems: NavbarItem[] }) => {
    const { t } = useLingui();
    const { isCollapsed, setIsCollapsed, navBarWidth, setNavBarWidth } = useNavBarContext();
    const getOptionForDirection = useGetOptionForDirection();

    const ref = useRef<HTMLDivElement | null>(null);
    useResizeObserver(
        ref,
        useCallback(() => setNavBarWidth(ref.current?.clientWidth ?? 0), [ref.current]),
    );

    const primaryItems = navBarItems.filter((item) => item.moreGroup === NavBarItemMoreGroup.GENERAL);
    const secondaryItems = navBarItems.filter((item) => item.moreGroup !== NavBarItemMoreGroup.GENERAL);

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: navBarWidth,
                '& .MuiDrawer-paper': {
                    zIndex: (theme) => theme.zIndex.drawer - 1,
                },
            }}
            slotProps={{
                paper: {
                    ref,
                },
            }}
        >
            <Box
                sx={{
                    pt: 'env(safe-area-inset-top)',
                    pl: 'env(safe-area-inset-left)',
                    minWidth: isCollapsed ? MIN_WIDTH_COLLAPSED : MIN_WIDTH_EXTENDED,
                    maxWidth: isCollapsed ? MAX_WIDTH_COLLAPSED : MAX_WIDTH_EXTENDED,
                }}
            >
                <DrawerHeader sx={{ justifyContent: isCollapsed ? 'center' : 'space-between' }}>
                    {!isCollapsed && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                            <Box
                                aria-hidden="true"
                                sx={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: '4px',
                                    backgroundColor: 'primary.main',
                                    color: 'primary.contrastText',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                                    fontWeight: 800,
                                    fontSize: '0.85rem',
                                    flexShrink: 0,
                                }}
                            >
                                M
                            </Box>
                            <Typography
                                variant="subtitle1"
                                noWrap
                                sx={{
                                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                                    fontWeight: 800,
                                    letterSpacing: '-0.02em',
                                }}
                            >
                                Mihon Web
                            </Typography>
                        </Box>
                    )}
                    <IconButton
                        aria-label={t`Collapse`}
                        aria-expanded={!isCollapsed}
                        onClick={() => setIsCollapsed(true)}
                        sx={{ minWidth: 44, minHeight: 44 }}
                    >
                        {getOptionForDirection(<ChevronLeftIcon />, <ChevronRightIcon />)}
                    </IconButton>
                </DrawerHeader>
                <Divider />
                <List sx={{ p: 1 }} dense={isCollapsed}>
                    {primaryItems.map((navBarItem) => (
                        <NavigationBarItem key={navBarItem.path} {...navBarItem} />
                    ))}
                </List>
                {secondaryItems.length > 0 && (
                    <>
                        <Divider sx={{ mx: 1.5 }} />
                        <List sx={{ p: 1 }} dense={isCollapsed}>
                            {secondaryItems.map((navBarItem) => (
                                <NavigationBarItem key={navBarItem.path} {...navBarItem} />
                            ))}
                        </List>
                    </>
                )}
            </Box>
        </Drawer>
    );
};
