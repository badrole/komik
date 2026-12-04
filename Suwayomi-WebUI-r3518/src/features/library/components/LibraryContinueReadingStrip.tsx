/*
 * Copyright (C) Contributors to the Suwayomi project
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { useMemo } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { Link } from 'react-router-dom';
import { useLingui } from '@lingui/react/macro';
import { AppRoutes } from '@/base/AppRoute.constants.ts';
import { SpinnerImage } from '@/base/components/SpinnerImage.tsx';
import { TypographyMaxLines } from '@/base/components/texts/TypographyMaxLines.tsx';
import { Chapters } from '@/features/chapter/services/Chapters.ts';
import { Mangas } from '@/features/manga/services/Mangas.ts';
import type { MangaThumbnailInfo } from '@/features/manga/Manga.types.ts';

type ContinueReadingManga = MangaThumbnailInfo & {
    id: number;
    title: string;
    unreadCount: number;
    chapters: {
        totalCount: number;
    };
    firstUnreadChapter?: {
        id: number;
        sourceOrder: number;
        isRead: boolean;
        name: string;
    } | null;
    lastReadChapter?: {
        id: number;
        sourceOrder: number;
        lastReadAt: string;
    } | null;
    source?: {
        displayName: string;
    } | null;
};

export const LibraryContinueReadingStrip = ({
    mangas,
    hidden = false,
}: {
    mangas: ContinueReadingManga[];
    hidden?: boolean;
}) => {
    const { t } = useLingui();
    const theme = useTheme();

    const leadManga = useMemo(() => {
        if (hidden || !mangas.length) {
            return null;
        }

        let best: ContinueReadingManga | null = null;
        let bestTimestamp = 0;

        for (const manga of mangas) {
            const hasChapter = manga.firstUnreadChapter != null || manga.lastReadChapter != null;
            if (!hasChapter) {
                // oxlint-disable-next-line no-continue
                continue;
            }

            const lastReadAt = Number(manga.lastReadChapter?.lastReadAt ?? 0);
            if (lastReadAt > bestTimestamp) {
                best = manga;
                bestTimestamp = lastReadAt;
            }
        }

        return best;
    }, [mangas, hidden]);

    if (!leadManga) {
        return null;
    }

    const targetChapter = leadManga.firstUnreadChapter ?? leadManga.lastReadChapter;
    if (!targetChapter) {
        return null;
    }

    const chapterLabel =
        'name' in targetChapter && targetChapter.name ? targetChapter.name : `#${targetChapter.sourceOrder}`;
    const isTargetRead = 'isRead' in targetChapter ? targetChapter.isRead : false;
    const totalChapters = leadManga.chapters.totalCount;
    const readChapters = Math.max(0, totalChapters - leadManga.unreadCount);
    const progressPercent = totalChapters > 0 ? Math.round((readChapters / totalChapters) * 100) : 0;
    const mangaPath = AppRoutes.manga.path(leadManga.id);
    const sourceName = leadManga.source?.displayName;

    return (
        <Box
            component="section"
            aria-label={t`Continue reading`}
            sx={{
                mx: 1,
                mt: 1.5,
                mb: 0.5,
                p: { xs: 1.5, sm: 2 },
                backgroundColor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderLeft: '4px solid',
                borderLeftColor: 'primary.main',
                borderRadius: 1.5,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                flexWrap: { xs: 'wrap', sm: 'nowrap' },
            }}
        >
            <Box
                sx={{
                    width: 64,
                    height: 96,
                    borderRadius: 0.75,
                    overflow: 'hidden',
                    flexShrink: 0,
                    border: '1px solid',
                    borderColor: 'divider',
                    backgroundColor: 'background.default',
                }}
            >
                <SpinnerImage
                    src={Mangas.getThumbnailUrl(leadManga)}
                    alt={leadManga.title}
                    imgStyle={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
            </Box>

            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                    variant="caption"
                    sx={{
                        display: 'block',
                        fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                        color: 'primary.main',
                        ...theme.applyStyles('dark', { color: 'primary.light' }),
                        mb: 0.25,
                    }}
                >
                    {t`Continue reading`}
                </Typography>
                <TypographyMaxLines variant="h6" component="h2" lines={1} sx={{ fontWeight: 800 }}>
                    {leadManga.title}
                </TypographyMaxLines>
                <TypographyMaxLines variant="body2" color="textSecondary" lines={1} sx={{ mb: 1 }}>
                    {sourceName ? `${chapterLabel} · ${sourceName}` : chapterLabel}
                </TypographyMaxLines>
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, maxWidth: 320 }}>
                    <LinearProgress
                        variant="determinate"
                        value={progressPercent}
                        sx={{ flex: 1, height: 6, borderRadius: 1 }}
                    />
                    <Typography
                        variant="caption"
                        color="textSecondary"
                        sx={{
                            fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                            fontVariantNumeric: 'tabular-nums',
                            flexShrink: 0,
                        }}
                    >
                        {`${readChapters}/${totalChapters}`}
                    </Typography>
                </Stack>
            </Box>

            <Stack direction="row" sx={{ gap: 1, width: { xs: '100%', sm: 'auto' }, flexShrink: 0 }}>
                <Button
                    component={Link}
                    to={`${mangaPath}/chapter/${targetChapter.sourceOrder}`}
                    state={Chapters.getReaderOpenChapterLocationState({ isRead: isTargetRead })}
                    variant="contained"
                    startIcon={<PlayArrowIcon />}
                    sx={{ flex: { xs: 1, sm: 'unset' }, minHeight: 44 }}
                >
                    {t`Resume`}
                </Button>
                <Button
                    component={Link}
                    to={mangaPath}
                    variant="outlined"
                    sx={{ flex: { xs: 1, sm: 'unset' }, minHeight: 44 }}
                >
                    {t`Chapters`}
                </Button>
            </Stack>
        </Box>
    );
};
