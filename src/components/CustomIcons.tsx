import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { COLORS } from '../theme/colors';

interface IconProps {
  size?: number;
  color?: string;
  cutoutColor?: string;
}

// Ícone de Tira de Filme Vertical (Seção 1, Aba Filmes, Cabeçalho Detalhes)
export const FilmStripIcon: React.FC<IconProps> = ({
  size = 24,
  color = COLORS.textPrimary,
  cutoutColor = COLORS.background,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="4" y="2" width="16" height="20" rx="2" fill={color} />
    {/* Perfurações laterais */}
    <Rect x="5.5" y="4" width="2" height="2.2" rx="0.5" fill={cutoutColor} />
    <Rect x="5.5" y="8" width="2" height="2.2" rx="0.5" fill={cutoutColor} />
    <Rect x="5.5" y="13.5" width="2" height="2.2" rx="0.5" fill={cutoutColor} />
    <Rect x="5.5" y="17.5" width="2" height="2.2" rx="0.5" fill={cutoutColor} />

    <Rect x="16.5" y="4" width="2" height="2.2" rx="0.5" fill={cutoutColor} />
    <Rect x="16.5" y="8" width="2" height="2.2" rx="0.5" fill={cutoutColor} />
    <Rect x="16.5" y="13.5" width="2" height="2.2" rx="0.5" fill={cutoutColor} />
    <Rect x="16.5" y="17.5" width="2" height="2.2" rx="0.5" fill={cutoutColor} />

    {/* Divisória central */}
    <Rect x="8.8" y="2" width="6.4" height="20" fill={color} />
    <Rect x="8.8" y="11.2" width="6.4" height="1.6" fill={cutoutColor} />
  </Svg>
);

// Ícone de Claquete com Estrelas (Seção 2 e Aba Séries)
export const ClapperStarsIcon: React.FC<IconProps> = ({
  size = 24,
  color = COLORS.textPrimary,
  cutoutColor = COLORS.background,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {/* Topo da claquete */}
    <Path
      d="M3 5C3 3.89543 3.89543 3 5 3H19C20.1046 3 21 3.89543 21 5V8H3V5Z"
      fill={color}
    />
    {/* Listras inclinadas na claquete */}
    <Path d="M6.5 3L4.5 8H6.8L8.8 3H6.5Z" fill={cutoutColor} />
    <Path d="M12 3L10 8H12.3L14.3 3H12Z" fill={cutoutColor} />
    <Path d="M17.5 3L15.5 8H17.8L19.8 3H17.5Z" fill={cutoutColor} />

    {/* Corpo da claquete */}
    <Path
      d="M3 9.5H21V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V9.5Z"
      fill={color}
    />
    {/* Estrela maior de 4 pontas no centro */}
    <Path
      d="M11 11.2L12.1 13.9L14.8 15L12.1 16.1L11 18.8L9.9 16.1L7.2 15L9.9 13.9L11 11.2Z"
      fill={cutoutColor}
    />
    {/* Estrela menor no canto superior direito */}
    <Path
      d="M16.2 10.8L16.7 12L17.9 12.5L16.7 13L16.2 14.2L15.7 13L14.5 12.5L15.7 12L16.2 10.8Z"
      fill={cutoutColor}
    />
  </Svg>
);

// Ícone de Formas Geométricas: Triângulo no topo, Quadrado embaixo à esquerda, Círculo embaixo à direita (Seção 3: Busque por categorias)
export const ShapesCategoryIcon: React.FC<IconProps> = ({
  size = 24,
  color = COLORS.textPrimary,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {/* Triângulo superior */}
    <Path d="M12 2.5L16.8 10.5H7.2L12 2.5Z" fill={color} />
    {/* Quadrado inferior esquerdo */}
    <Rect x="3" y="13.2" width="7.8" height="7.8" rx="1.2" fill={color} />
    {/* Círculo inferior direito */}
    <Circle cx="17" cy="17.1" r="4.1" fill={color} />
  </Svg>
);

// Ícone de Avião de Papel Sólido ("Enviar para um amigo" - Anexo 2)
export const PaperPlaneSendIcon: React.FC<IconProps> = ({
  size = 20,
  color = COLORS.textPrimary,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21.5 3.5L2.5 11.2L10.2 14.2L13.2 21.9L21.5 3.5Z"
      fill={color}
      stroke={color}
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </Svg>
);

// Ilustração de Sucesso com Círculo Verde + Checkmark + Partículas (modal de sucesso)
export const SuccessSparklesIllustration: React.FC<{ size?: number }> = ({
  size = 130,
}) => (
  <Svg width={size} height={size} viewBox="0 0 140 140" fill="none">
    {/* Partículas decorativas verdes ao redor */}
    <Circle cx="76" cy="18" r="2.8" fill={COLORS.success} />
    <Circle cx="52" cy="30" r="2.6" fill={COLORS.success} />
    <Circle cx="94" cy="36" r="5.2" fill={COLORS.success} />
    <Circle cx="28" cy="48" r="1.8" fill={COLORS.success} />
    <Circle cx="104" cy="58" r="1.5" fill={COLORS.success} />
    <Circle cx="39" cy="79" r="3.6" fill={COLORS.success} />
    <Circle cx="86" cy="80" r="2.3" fill={COLORS.success} />
    <Circle cx="54" cy="89" r="1.4" fill={COLORS.success} />

    {/* Círculo Central Verde */}
    <Circle
      cx="68"
      cy="58"
      r="24"
      stroke={COLORS.success}
      strokeWidth="5"
    />

    {/* Checkmark central Verde */}
    <Path
      d="M59 58.5L65 64.5L77.5 52"
      stroke={COLORS.success}
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// Ícone de Bandeira/Bookmark com sinal de "+" recortado no canto superior direito (Anexo 1 - Busca)
export const BookmarkPlusIcon: React.FC<IconProps & { saved?: boolean }> = ({
  size = 28,
  color = COLORS.primary,
  cutoutColor = '#26262B',
  saved = false,
}) => (
  <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
    {/* Corpo do Bookmark */}
    <Path
      d="M5 5.2C5 3.98497 5.98497 3 7.2 3H18.8C20.015 3 21 3.98497 21 5.2V24.2C21 25.0225 20.1112 25.5378 19.3974 25.1299L13 21.4742L6.6026 25.1299C5.88882 25.5378 5 25.0225 5 24.2V5.2Z"
      fill={color}
    />
    {!saved ? (
      <>
        {/* Círculo de recorte escuro no canto superior direito da bandeira */}
        <Circle cx="20.5" cy="6.8" r="5.2" fill={cutoutColor} />
        {/* Sinal de + */}
        <Path
          d="M20.5 3.6V10M17.3 6.8H23.7"
          stroke={color}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </>
    ) : (
      /* Checkmark interno quando já está salvo */
      <Path
        d="M9.5 13.2L12 15.7L16.8 10.5"
        stroke={cutoutColor}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </Svg>
);

// Ícone de 4 Quadrados (Miniaturas - Anexo 3)
export const GridFourIcon: React.FC<IconProps> = ({
  size = 18,
  color = COLORS.white,
}) => (
  <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
    <Rect x="2" y="2" width="7" height="7" rx="1.8" fill={color} />
    <Rect x="11" y="2" width="7" height="7" rx="1.8" fill={color} />
    <Rect x="2" y="11" width="7" height="7" rx="1.8" fill={color} />
    <Rect x="11" y="11" width="7" height="7" rx="1.8" fill={color} />
  </Svg>
);

// Ícone de Lista com Pontos e Barras (Lista - Anexo 3)
export const ListBulletIcon: React.FC<IconProps> = ({
  size = 18,
  color = COLORS.white,
}) => (
  <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
    <Circle cx="3.2" cy="4.5" r="1.6" fill={color} />
    <Rect x="7" y="3.3" width="11" height="2.4" rx="1.2" fill={color} />
    <Circle cx="3.2" cy="10" r="1.6" fill={color} />
    <Rect x="7" y="8.8" width="11" height="2.4" rx="1.2" fill={color} />
    <Circle cx="3.2" cy="15.5" r="1.6" fill={color} />
    <Rect x="7" y="14.3" width="11" height="2.4" rx="1.2" fill={color} />
  </Svg>
);




