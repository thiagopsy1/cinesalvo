import React from 'react';
import { Easing, StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { MoviesScreen } from '../screens/MoviesScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { SeriesScreen } from '../screens/SeriesScreen';
import { EditScreen } from '../screens/EditScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { DetailsScreen } from '../screens/DetailsScreen';
import { CategoryScreen } from '../screens/CategoryScreen';
import { AnimatedWaveTabBar } from '../components/AnimatedWaveTabBar';
import { AppBackground } from '../components/AppBackground';
import { CineSalvoLogo } from '../components/CineSalvoLogo';
import { ThreeDotsLoader } from '../components/ThreeDotsLoader';
import { useApp } from '../context/AppContext';
import { COLORS } from '../theme/colors';
import { RootStackParamList, RootTabParamList } from '../types';

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      initialRouteName="Inicio"
      tabBar={(props) => <AnimatedWaveTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        transitionSpec: {
          animation: 'timing',
          config: {
            duration: 450,
            easing: Easing.inOut(Easing.cubic),
          },
        },
        sceneStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} />
      <Tab.Screen name="Filmes" component={MoviesScreen} />
      <Tab.Screen name="Busca" component={SearchScreen} />
      <Tab.Screen name="Series" component={SeriesScreen} />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
      <Tab.Screen name="Editar" component={EditScreen} />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const { loading } = useApp();

  // Splash de carregamento enquanto os dados salvos no aparelho são lidos;
  // depois o app abre direto na aba Início.
  if (loading) {
    return (
      <AppBackground>
        <View style={styles.splash}>
          <CineSalvoLogo width={220} />
          <Text style={styles.splashSubtitle}>A sua lista de filmes e séries</Text>
          <ThreeDotsLoader size={46} color={COLORS.white} />
        </View>
      </AppBackground>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.background },
        animation: 'fade_from_bottom',
        animationDuration: 450,
        navigationBarColor: COLORS.primary,
        navigationBarTranslucent: true,
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabNavigator}
        options={{ navigationBarColor: COLORS.primary }}
      />
      <Stack.Screen
        name="Detalhes"
        component={DetailsScreen}
        options={{ navigationBarColor: COLORS.primary }}
      />
      <Stack.Screen
        name="Categoria"
        component={CategoryScreen}
        options={{ navigationBarColor: COLORS.primary }}
      />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashSubtitle: {
    marginTop: 14,
    marginBottom: 28,
    color: COLORS.textSecondary,
    fontSize: 13.5,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});
