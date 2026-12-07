import { DEFAULT_PROVIDERS_BR, INITIAL_WATCHLIST } from '../data/mockData';
import { MediaItem, MediaType, StreamingProvider } from '../types';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_ORIGINAL_IMAGE = 'https://image.tmdb.org/t/p/original';

// Gêneros do TMDB (filmes e séries) → categorias exibidas no app.
// Os nomes precisam bater com os de CATEGORIES em data/mockData.ts.
const GENRE_MAP_PT: Record<number, string> = {
  28: 'Ação',
  12: 'Aventura',
  16: 'Animação',
  35: 'Comédia',
  80: 'Crime',
  99: 'Documentário',
  18: 'Drama',
  10751: 'Família',
  14: 'Fantasia',
  36: 'História',
  27: 'Terror',
  10402: 'Música',
  9648: 'Suspense',
  10749: 'Romance',
  878: 'Ficção',
  10770: 'Drama',
  53: 'Thriller',
  10752: 'Guerra',
  37: 'Faroeste',
  // Gêneros exclusivos de séries
  10759: 'Ação',
  10765: 'Ficção',
  10762: 'Família',
  10764: 'Reality',
  10766: 'Drama',
  10768: 'Guerra',
};

// Usa o primeiro gênero do título que o app conhece; sem nenhum, cai em Drama.
const resolveCategory = (genreIds: unknown): string => {
  if (Array.isArray(genreIds)) {
    for (const id of genreIds) {
      const name = GENRE_MAP_PT[id as number];
      if (name) return name;
    }
  }
  return 'Drama';
};

const getApiKey = (): string => {
  return process.env.EXPO_PUBLIC_TMDB_API_KEY || '';
};

const isTmdbConfigured = (): boolean => {
  const key = getApiKey();
  return Boolean(key && key !== 'sua_chave_tmdb_aqui' && key.length > 10);
};

const buildHeaders = (): Record<string, string> => {
  const key = getApiKey();
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (key.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
};

const buildUrl = (endpoint: string, params: Record<string, string> = {}): string => {
  const key = getApiKey();
  const searchParams = new URLSearchParams({
    language: 'pt-BR',
    ...params,
  });
  if (key && !key.startsWith('eyJ')) {
    searchParams.set('api_key', key);
  }
  return `${TMDB_BASE_URL}${endpoint}?${searchParams.toString()}`;
};

export async function searchMediaTMDB(query: string): Promise<MediaItem[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) {
    return INITIAL_WATCHLIST;
  }

  // Caso a chave TMDB esteja configurada, realiza busca real em pt-BR
  if (isTmdbConfigured()) {
    try {
      // Remove palavras auxiliares como "filme", "série", "terror" caso o usuário digite "filme a coisa terror"
      const normalizedSearch = cleanQuery
        .replace(/\b(filme|serie|série|terror|acao|ação|comedia|comédia|drama|suspense|thriller)\b/gi, '')
        .trim() || cleanQuery;

      const url = buildUrl('/search/multi', {
        query: normalizedSearch,
        include_adult: 'false',
      });

      const response = await fetch(url, { headers: buildHeaders() });
      if (response.ok) {
        const data = await response.json();
        const results = (data.results || []).filter(
          (r: any) => r.media_type === 'movie' || r.media_type === 'tv'
        );

        if (results.length > 0) {
          return results.slice(0, 12).map((raw: any): MediaItem => {
            const mediaType: MediaType = raw.media_type === 'tv' ? 'tv' : 'movie';
            const dateStr = raw.release_date || raw.first_air_date || '2024';
            const year = dateStr.slice(0, 4) || '2024';
            const category = resolveCategory(raw.genre_ids);

            return {
              id: `${mediaType}-${raw.id}`,
              tmdbId: raw.id,
              mediaType,
              title: raw.title || raw.name || 'Título',
              category,
              year,
              posterUrl: raw.poster_path
                ? `${TMDB_IMAGE_BASE}${raw.poster_path}`
                : INITIAL_WATCHLIST[0].posterUrl,
              backdropUrl: raw.backdrop_path
                ? `${TMDB_IMAGE_BASE}${raw.backdrop_path}`
                : undefined,
              overview:
                raw.overview ||
                'Sinopse oficial em português disponibilizada através do catálogo TMDB.',
              isNew: true,
              providers: [],
            };
          });
        }
      }
    } catch {
      // Fallback silencioso para os dados locais caso sem internet ou token inválido
    }
  }

  // Fallback inteligente local (suporta "filme a coisa terror", "a coisa", etc.)
  const lower = cleanQuery.toLowerCase();
  if (lower.includes('coisa')) {
    return [INITIAL_WATCHLIST[0], ...INITIAL_WATCHLIST.slice(1)];
  }

  const filtered = INITIAL_WATCHLIST.filter(
    (item) =>
      item.title.toLowerCase().includes(lower) ||
      item.category.toLowerCase().includes(lower) ||
      item.year.includes(lower)
  );

  return filtered.length > 0 ? filtered : INITIAL_WATCHLIST;
}

export async function fetchTrendingTMDB(limit: number = 5): Promise<MediaItem[]> {
  if (isTmdbConfigured()) {
    try {
      const url = buildUrl('/trending/all/day');
      const res = await fetch(url, { headers: buildHeaders() });
      if (res.ok) {
        const data = await res.json();
        const results = (data.results || []).filter(
          (r: any) => r.media_type === 'movie' || r.media_type === 'tv'
        );
        if (results.length > 0) {
          return results.slice(0, limit).map((raw: any): MediaItem => {
            const mediaType: MediaType = raw.media_type === 'tv' ? 'tv' : 'movie';
            const dateStr = raw.release_date || raw.first_air_date || '2024';
            const year = dateStr.slice(0, 4) || '2024';
            const category = resolveCategory(raw.genre_ids);

            return {
              id: `${mediaType}-${raw.id}`,
              tmdbId: raw.id,
              mediaType,
              title: raw.title || raw.name || 'Título',
              category,
              year,
              posterUrl: raw.poster_path
                ? `${TMDB_IMAGE_BASE}${raw.poster_path}`
                : INITIAL_WATCHLIST[0].posterUrl,
              backdropUrl: raw.backdrop_path
                ? `${TMDB_IMAGE_BASE}${raw.backdrop_path}`
                : undefined,
              overview:
                raw.overview ||
                'Sinopse oficial em português disponibilizada através do catálogo TMDB.',
              isNew: true,
              providers: [],
            };
          });
        }
      }
    } catch {
      // Fallback silencioso
    }
  }

  return INITIAL_WATCHLIST.slice(0, limit);
}


async function searchYouTubeTrailerKey(searchQuery: string): Promise<string> {
  try {
    const encoded = encodeURIComponent(searchQuery.trim());
    const res = await fetch(`https://www.youtube.com/results?search_query=${encoded}`, {
      headers: {
        Accept: 'text/html',
        'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    });
    if (res.ok) {
      const html = await res.text();
      const match = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
      if (match && match[1]) {
        return match[1];
      }
    }
  } catch {
    // Silencioso caso bloqueado ou offline
  }
  return '';
}

function pickBestTMDBYoutubeVideo(videos: any[]): string {
  if (!Array.isArray(videos) || videos.length === 0) return '';
  const ytVideos = videos.filter(
    (v) => v && v.site === 'YouTube' && typeof v.key === 'string' && v.key.length > 0
  );
  if (ytVideos.length === 0) return '';

  const scoreVideo = (v: any): number => {
    let score = 0;
    const type = (v.type || '').toLowerCase();
    const lang = (v.iso_639_1 || '').toLowerCase();
    const name = (v.name || '').toLowerCase();

    if (type === 'trailer') score += 100;
    else if (type === 'teaser') score += 50;
    else if (type === 'clip') score += 20;

    if (v.official) score += 30;
    if (lang === 'pt') score += 25;
    else if (lang === 'en') score += 15;

    if (name.includes('official trailer') || name.includes('trailer oficial')) {
      score += 20;
    } else if (name.includes('trailer')) {
      score += 10;
    }

    return score;
  };

  const sorted = [...ytVideos].sort((a, b) => scoreVideo(b) - scoreVideo(a));
  return sorted[0]?.key || '';
}

const CANONICAL_PLATFORM_CONFIG: Array<{
  key: string;
  priority: number;
  displayName: string;
  matchKeywords: string[];
  officialLogoUrl?: string;
}> = [
  {
    key: 'netflix',
    priority: 1,
    displayName: 'Netflix',
    matchKeywords: ['netflix'],
    officialLogoUrl: 'https://image.tmdb.org/t/p/original/pbpMk2JmcoNnQwx5JGpXngfoWtp.jpg',
  },
  {
    key: 'prime_video',
    priority: 2,
    displayName: 'Prime Video',
    matchKeywords: ['amazon prime video', 'prime video', 'amazon video'],
    officialLogoUrl: 'https://image.tmdb.org/t/p/original/dQeAar5H991VYporEjUspolDarG.jpg',
  },
  {
    key: 'apple_tv',
    priority: 3,
    displayName: 'Apple TV',
    matchKeywords: ['apple tv', 'apple itunes'],
    officialLogoUrl: 'https://image.tmdb.org/t/p/original/6uhKBfmtzFqOcLousHwZuzcrScK.jpg',
  },
  {
    key: 'paramount',
    priority: 4,
    displayName: 'Paramount+',
    matchKeywords: ['paramount'],
    officialLogoUrl: 'https://image.tmdb.org/t/p/original/fi83B1oztoS47xxcemFdPMhIzK.jpg',
  },
  {
    key: 'globoplay',
    priority: 5,
    displayName: 'Globoplay',
    matchKeywords: ['globoplay'],
    officialLogoUrl: 'https://image.tmdb.org/t/p/original/7Cg8esVVXOijXAm1f1vrS7jVjcN.jpg',
  },
  {
    key: 'disney',
    priority: 6,
    displayName: 'Disney+',
    matchKeywords: ['disney'],
    officialLogoUrl: 'https://image.tmdb.org/t/p/original/97yvRBw1GzX7fXprcF80er19ot.jpg',
  },
  {
    key: 'max',
    priority: 7,
    displayName: 'Max',
    matchKeywords: ['hbo max', 'max'],
  },
  {
    key: 'telecine',
    priority: 8,
    displayName: 'Telecine',
    matchKeywords: ['telecine'],
  },
  {
    key: 'claro',
    priority: 9,
    displayName: 'Claro tv+',
    matchKeywords: ['claro'],
  },
  {
    key: 'mubi',
    priority: 10,
    displayName: 'MUBI',
    matchKeywords: ['mubi'],
  },
  {
    key: 'crunchyroll',
    priority: 11,
    displayName: 'Crunchyroll',
    matchKeywords: ['crunchyroll'],
  },
  {
    key: 'looke',
    priority: 12,
    displayName: 'Looke',
    matchKeywords: ['looke'],
  },
  {
    key: 'adrenalina_pura',
    priority: 13,
    displayName: 'Adrenalina Pura',
    matchKeywords: ['adrenalina pura'],
  },
];

function normalizeAndSortProviders(rawList: any[]): StreamingProvider[] {
  if (!Array.isArray(rawList) || rawList.length === 0) return [];

  const isResellerChannel = (name: string) => {
    const lower = (name || '').toLowerCase();
    return (
      lower.includes('amazon channel') ||
      lower.includes('apple tv channel') ||
      lower.includes('claro tv+') ||
      lower.includes('with ads') ||
      lower.includes('standard with ads')
    );
  };

  const getCanonicalMatch = (name: string) => {
    const lower = (name || '').toLowerCase();
    // Se for um canal revendido dentro de outra plataforma (ex: "Paramount+ Amazon Channel" ou "Apple TV Plus Amazon Channel"),
    // identifica primeiro a marca principal antes de cair em "amazon" ou "apple tv"
    for (const cfg of CANONICAL_PLATFORM_CONFIG) {
      if (cfg.key === 'prime_video' || cfg.key === 'apple_tv') continue;
      if (cfg.matchKeywords.some((kw) => lower.includes(kw))) {
        return cfg;
      }
    }
    if (lower.includes('apple tv')) {
      return CANONICAL_PLATFORM_CONFIG.find((c) => c.key === 'apple_tv');
    }
    if (
      lower.includes('amazon prime') ||
      lower.includes('prime video') ||
      lower.includes('amazon video')
    ) {
      return CANONICAL_PLATFORM_CONFIG.find((c) => c.key === 'prime_video');
    }
    return undefined;
  };

  const groupedByBrand = new Map<
    string,
    {
      provider: StreamingProvider;
      priority: number;
      isChannelVariant: boolean;
    }
  >();

  for (const raw of rawList) {
    if (!raw || !raw.provider_name) continue;
    const rawName = String(raw.provider_name).trim();
    const canonical = getCanonicalMatch(rawName);
    const brandKey = canonical
      ? canonical.key
      : rawName
          .toLowerCase()
          .replace(/\s*(amazon|apple tv)\s*channel.*$/i, '')
          .trim();

    const priority = canonical ? canonical.priority : 100;
    const channelVariant = isResellerChannel(rawName);

    const rawLogo = raw.logo_path
      ? raw.logo_path.startsWith('http')
        ? raw.logo_path
        : `${TMDB_ORIGINAL_IMAGE}${raw.logo_path}`
      : '';

    const normalizedProvider: StreamingProvider = {
      provider_id: raw.provider_id,
      provider_name: canonical ? canonical.displayName : rawName,
      logo_path:
        channelVariant && canonical?.officialLogoUrl
          ? canonical.officialLogoUrl
          : rawLogo || canonical?.officialLogoUrl || '',
    };

    const existing = groupedByBrand.get(brandKey);
    if (!existing) {
      groupedByBrand.set(brandKey, {
        provider: normalizedProvider,
        priority,
        isChannelVariant: channelVariant,
      });
    } else if (existing.isChannelVariant && !channelVariant) {
      // Substitui a versão "Amazon Channel / Apple TV Channel" pela plataforma principal oficial
      groupedByBrand.set(brandKey, {
        provider: normalizedProvider,
        priority,
        isChannelVariant: false,
      });
    }
  }

  return Array.from(groupedByBrand.values())
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 5)
    .map((entry) => entry.provider);
}

export async function fetchMediaDetailsTMDB(item: MediaItem): Promise<{
  trailerKey: string;
  providers: StreamingProvider[];
  overview: string;
}> {
  let trailerKey = item.trailerKey || '';
  let providers: StreamingProvider[] = item.providers || [];
  let overview = item.overview;
  let originalTitle = '';

  const typeLabel = item.mediaType === 'tv' ? 'Série' : 'Filme';

  if (isTmdbConfigured()) {
    try {
      // 1. Buscar Detalhes em pt-BR + Vídeos incluindo idiomas pt-BR, pt e en (original)
      const detailUrl = buildUrl(`/${item.mediaType}/${item.tmdbId}`, {
        append_to_response: 'videos',
        include_video_language: 'pt-BR,pt,en,null',
      });
      const detailRes = await fetch(detailUrl, { headers: buildHeaders() });
      if (detailRes.ok) {
        const detailData = await detailRes.json();
        if (detailData.overview) {
          overview = detailData.overview;
        }
        originalTitle =
          detailData.original_title || detailData.original_name || '';

        const videos: any[] = detailData?.videos?.results || [];
        const bestKey = pickBestTMDBYoutubeVideo(videos);
        if (bestKey) {
          trailerKey = bestKey;
        }
      }

      // Se ainda não encontrou vídeo na chamada combinada, consulta o endpoint /videos sem restrição de idioma
      if (!trailerKey) {
        const videosEnUrl = buildUrl(`/${item.mediaType}/${item.tmdbId}/videos`, {
          language: 'en-US',
        });
        const videosEnRes = await fetch(videosEnUrl, { headers: buildHeaders() });
        if (videosEnRes.ok) {
          const videosEnData = await videosEnRes.json();
          const bestEnKey = pickBestTMDBYoutubeVideo(videosEnData?.results || []);
          if (bestEnKey) {
            trailerKey = bestEnKey;
          }
        }
      }

      // 2. Buscar Provedores de Streaming reais do título no Brasil (/watch/providers região BR)
      const providersUrl = buildUrl(`/${item.mediaType}/${item.tmdbId}/watch/providers`);
      const provRes = await fetch(providersUrl, { headers: buildHeaders() });
      if (provRes.ok) {
        const provData = await provRes.json();
        const brData = provData?.results?.BR || provData?.results?.US;

        // Prioriza streaming por assinatura (flatrate/free/ads); usa rent/buy apenas se não houver streaming por assinatura
        const subscriptionProviders: any[] = [
          ...(brData?.flatrate || []),
          ...(brData?.free || []),
          ...(brData?.ads || []),
        ];
        const transactionalProviders: any[] = [
          ...(brData?.rent || []),
          ...(brData?.buy || []),
        ];

        const sourceList =
          subscriptionProviders.length > 0
            ? subscriptionProviders
            : transactionalProviders;

        providers = normalizeAndSortProviders(sourceList);
      }
    } catch {
      // Continua para a busca por título + categoria + data
    }
  }

  // 3. Busca direta no YouTube por: Título + Categoria + Ano (e Título Original + Ano) caso o TMDB não retorne trailer
  if (!trailerKey) {
    const queryByTitleCategoryYear = `${item.title} ${typeLabel} ${item.category} ${item.year} trailer`;
    trailerKey = await searchYouTubeTrailerKey(queryByTitleCategoryYear);

    if (!trailerKey && originalTitle && originalTitle !== item.title) {
      const queryByOriginal = `${originalTitle} ${item.category} ${item.year} official trailer`;
      trailerKey = await searchYouTubeTrailerKey(queryByOriginal);
    }
  }

  return { trailerKey, providers, overview };
}

export async function enrichWatchlistWithTMDB(items: MediaItem[]): Promise<MediaItem[]> {
  if (!isTmdbConfigured()) {
    return items;
  }

  try {
    const updated = await Promise.all(
      items.map(async (item) => {
        try {
          const url = buildUrl(`/${item.mediaType}/${item.tmdbId}`);
          const res = await fetch(url, { headers: buildHeaders() });
          if (res.ok) {
            const data = await res.json();
            return {
              ...item,
              posterUrl: data.poster_path
                ? `${TMDB_IMAGE_BASE}${data.poster_path}`
                : item.posterUrl,
              backdropUrl: data.backdrop_path
                ? `${TMDB_IMAGE_BASE}${data.backdrop_path}`
                : item.backdropUrl,
              overview: data.overview || item.overview,
            };
          }
        } catch {
          // Mantém item original
        }
        return item;
      })
    );
    return updated;
  } catch {
    return items;
  }
}


