export type MediaType = 'movie' | 'tv';

export interface StreamingProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

export interface MediaItem {
  id: string;
  tmdbId: number;
  mediaType: MediaType;
  title: string;
  category: string;
  year: string;
  posterUrl: string;
  backdropUrl?: string;
  overview: string;
  isNew?: boolean;
  watched?: boolean;
  trailerKey?: string;
  providers?: StreamingProvider[];
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  username: string;
  avatarUrl?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  tmdbGenreId: number;
}

export type RootTabParamList = {
  Inicio: undefined;
  Filmes: undefined;
  Busca: undefined;
  Series: undefined;
  Editar: undefined;
  Perfil: undefined;
};

export type RootStackParamList = {
  MainTabs: { screen?: keyof RootTabParamList } | undefined;
  Detalhes: { item?: MediaItem; initialQuery?: string; categoryFilter?: string };
  Categoria: { category: string };
};

