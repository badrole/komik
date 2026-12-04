/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useColorScheme } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import ContrastIcon from '@mui/icons-material/Contrast';
import InstallMobileIcon from '@mui/icons-material/InstallMobile';
import CheckIcon from '@mui/icons-material/Check';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useHotkeys } from 'react-hotkeys-hook';
import { useLingui } from '@lingui/react/macro';
import { AppRoutes } from '@/base/AppRoute.constants.ts';
import { CustomTooltip } from '@/base/components/CustomTooltip.tsx';
import { MediaQuery } from '@/base/utils/MediaQuery.tsx';
import { useAppThemeContext } from '@/features/theme/AppThemeContext.tsx';
import { ThemeMode } from '@/features/theme/AppTheme.types.ts';
import { AppStorage } from '@/lib/storage/AppStorage.ts';
import { MUI_THEME_MODE_KEY } from '@/lib/mui/MUI.constants.ts';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const NavbarQuickActions = () => {
    const { t } = useLingui();
    const location = useLocation();
    const navigate = useNavigate();
    const isMobileWidth = MediaQuery.useIsMobileWidth();

    const { themeMode, setThemeMode, shouldUsePureBlackMode, setShouldUsePureBlackMode } = useAppThemeContext();
    const { mode, setMode } = useColorScheme();
    const actualThemeMode = (mode ?? themeMode) as ThemeMode;
    const isDarkMode = MediaQuery.getThemeMode(actualThemeMode) === ThemeMode.DARK;

    const [themeMenuAnchor, setThemeMenuAnchor] = useState<HTMLElement | null>(null);
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

    const searchAllPath = AppRoutes.sources.children.searchAll.path();
    const isOnGlobalSearch = location.pathname === searchAllPath;

    useHotkeys(
        'ctrl+k, meta+k',
        (e) => {
            e.preventDefault();
            if (!isOnGlobalSearch) {
                navigate(searchAllPath);
            }
        },
        [isOnGlobalSearch, navigate, searchAllPath],
    );

    useEffect(() => {
        const handleBeforeInstallPrompt = (event: Event) => {
            event.preventDefault();
            setDeferredPrompt(event as BeforeInstallPromptEvent);
        };
        const handleAppInstalled = () => {
            setDeferredPrompt(null);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    const applyThemeSelection = (nextMode: ThemeMode, pureBlack: boolean) => {
        setThemeMode(nextMode);
        setMode(nextMode);
        setShouldUsePureBlackMode(pureBlack);
        AppStorage.local.setItem(MUI_THEME_MODE_KEY, nextMode, true);
        setThemeMenuAnchor(null);
    };

    const handleInstallClick = async () => {
        if (!deferredPrompt) {
            return;
        }
        await deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        setDeferredPrompt(null);
    };

    return (
        <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5, ml: 0.5, flexShrink: 0 }}>
            {!isOnGlobalSearch &&
                (isMobileWidth ? (
                    <CustomTooltip title={t`Global Search`}>
                        <IconButton
                            component={Link}
                            to={searchAllPath}
                            color="inherit"
                            aria-label={t`Global Search`}
                            sx={{ minWidth: 44, minHeight: 44 }}
                        >
                            <SearchIcon />
                        </IconButton>
                    </CustomTooltip>
                ) : (
                    <Button
                        component={Link}
                        to={searchAllPath}
                        variant="outlined"
                        size="small"
                        startIcon={<SearchIcon fontSize="small" />}
                        sx={{
                            color: 'text.primary',
                            borderColor: 'divider',
                            minHeight: 36,
                            px: 1.25,
                            gap: 0.5,
                        }}
                    >
                        <span>{t`Global Search`}</span>
                        <Typography
                            component="kbd"
                            variant="caption"
                            sx={{
                                fontFamily: '"JetBrains Mono", monospace',
                                fontSize: '0.7rem',
                                color: 'text.secondary',
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: '3px',
                                px: 0.5,
                                lineHeight: 1.4,
                            }}
                        >
                            Ctrl+K
                        </Typography>
                    </Button>
                ))}

            {deferredPrompt && (
                <CustomTooltip title={t`Install`}>
                    <IconButton
                        color="primary"
                        aria-label={t`Install`}
                        onClick={() => void handleInstallClick()}
                        sx={{ minWidth: 44, minHeight: 44 }}
                    >
                        <InstallMobileIcon />
                    </IconButton>
                </CustomTooltip>
            )}

            <CustomTooltip title={t`Theme mode`}>
                <IconButton
                    color="inherit"
                    aria-label={t`Theme mode`}
                    aria-haspopup="menu"
                    aria-expanded={Boolean(themeMenuAnchor)}
                    onClick={(e) => setThemeMenuAnchor(e.currentTarget)}
                    sx={{ minWidth: 44, minHeight: 44 }}
                >
                    {isDarkMode ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
                </IconButton>
            </CustomTooltip>

            <Menu
                anchorEl={themeMenuAnchor}
                open={Boolean(themeMenuAnchor)}
                onClose={() => setThemeMenuAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <MenuItem onClick={() => applyThemeSelection(ThemeMode.DARK, false)} sx={{ gap: 1.5, minHeight: 44 }}>
                    <DarkModeOutlinedIcon fontSize="small" />
                    <Typography sx={{ flexGrow: 1 }}>{t`Dark`}</Typography>
                    {isDarkMode && !shouldUsePureBlackMode && <CheckIcon fontSize="small" color="primary" />}
                </MenuItem>
                <MenuItem onClick={() => applyThemeSelection(ThemeMode.LIGHT, false)} sx={{ gap: 1.5, minHeight: 44 }}>
                    <LightModeOutlinedIcon fontSize="small" />
                    <Typography sx={{ flexGrow: 1 }}>{t`Light`}</Typography>
                    {!isDarkMode && <CheckIcon fontSize="small" color="primary" />}
                </MenuItem>
                <MenuItem onClick={() => applyThemeSelection(ThemeMode.DARK, true)} sx={{ gap: 1.5, minHeight: 44 }}>
                    <ContrastIcon fontSize="small" />
                    <Typography sx={{ flexGrow: 1 }}>{t`Pure black dark mode`}</Typography>
                    {isDarkMode && shouldUsePureBlackMode && <CheckIcon fontSize="small" color="primary" />}
                </MenuItem>
            </Menu>
        </Stack>
    );
};
