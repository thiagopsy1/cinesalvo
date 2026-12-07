<p align="center">
  <img src="assets/icon.png" alt="CineSalvo" width="120" />
</p>

<h1 align="center">CineSalvo</h1>

<p align="center">A sua lista de filmes e séries: simples, rápida e sem cadastro.</p>

---

O CineSalvo é um app para guardar os filmes e séries que você quer assistir. Ele abre direto na sua lista: não tem login, cadastro nem servidor. Tudo fica salvo no seu próprio aparelho.

## Funcionalidades

- **Busca** de filmes e séries com dados do [TMDB](https://www.themoviedb.org)
- **Lista pessoal** separada em filmes e séries, com os últimos adicionados na tela inicial
- **Categorias** (Ação, Comédia, Drama, Terror e mais 15) com a contagem de títulos de cada uma
- **Detalhes** de cada título: sinopse, trailer e onde assistir
- **Marcar como assistido** (segure o dedo sobre um título na tela inicial)
- **Enviar** um título para amigos pelo compartilhamento do próprio celular
- **Perfil opcional**: nome e foto, só se você quiser
- **Backup da lista**: exporte e importe tudo em um arquivo, pelas Configurações
- **Sem conta e sem servidor**: os dados ficam apenas no aparelho

## Baixar para Android

Baixe o arquivo `.apk` mais recente na página de [Releases](https://github.com/thiagopsy1/cinesalvo/releases/latest) e abra no celular. O Android vai pedir permissão para instalar apps de fora da Play Store: é só permitir para o navegador ou o gerenciador de arquivos que você usou.

## Como rodar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org) 20 ou mais recente
- Uma chave gratuita da API do TMDB
- Para testar no celular: o app **Expo Go** ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779))

### 1. Gere sua chave do TMDB

1. Crie uma conta em [themoviedb.org](https://www.themoviedb.org/signup).
2. Vá em **Configurações → API** e solicite uma chave do tipo **Developer**.
3. Copie a **API Key** (v3) ou o **API Read Access Token** (v4). O app aceita qualquer uma das duas.

### 2. Instale e configure

```bash
git clone https://github.com/thiagopsy1/cinesalvo.git
cd cinesalvo
npm install
```

Copie o arquivo `.env.example` para `.env` e cole a sua chave:

```
EXPO_PUBLIC_TMDB_API_KEY=sua_chave_aqui
```

> O `.env` não vai para o git. Nunca publique a sua chave.

### 3. Inicie

```bash
npm start        # abre o Expo; escaneie o QR code com o Expo Go
npm run android  # abre no emulador ou celular Android conectado
npm run web      # abre a versão web no navegador
```

Para conferir os tipos do TypeScript:

```bash
npm run typecheck
```

## Tecnologias

- [Expo](https://expo.dev) e [React Native](https://reactnative.dev) com TypeScript
- [React Navigation](https://reactnavigation.org) para as telas e abas
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) para salvar os dados no aparelho
- [API do TMDB](https://developer.themoviedb.org) para os dados de filmes e séries

## Estrutura

```
assets/          ícone, logo e fundo do app
src/
  components/    componentes reutilizáveis (topo, cards, barra de abas...)
  context/       estado do app e armazenamento local
  data/          categorias e dados de exemplo
  navigation/    navegação entre telas
  screens/       telas (Início, Filmes, Séries, Busca, Detalhes, Perfil...)
  services/      integração com a API do TMDB
  theme/         cores e espaçamentos
```

## Créditos

<a href="https://www.themoviedb.org"><img src="assets/tmdb_logo.svg" alt="TMDB" width="140" /></a>

Os dados de filmes e séries, pôsteres e trailers vêm do [TMDB](https://www.themoviedb.org).

**Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.**

## Licença

O código do CineSalvo está sob a [licença MIT](LICENSE): você pode usar, copiar e modificar, desde que mantenha o aviso de copyright.

O nome CineSalvo, o logo e o ícone identificam este app e não fazem parte da licença do código. Os dados, pôsteres e o logo do TMDB seguem os [termos de uso do TMDB](https://www.themoviedb.org/api-terms-of-use).
