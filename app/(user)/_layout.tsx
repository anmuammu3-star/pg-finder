import { Tabs } from 'expo-router';
import {
  Compass,
  GitCompareArrows,
  Heart,
  Home,
  User,
} from 'lucide-react-native';
import React from 'react';
import { Palette } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

export default function UserTabsLayout() {
  const compareCount = useAppStore((s) => s.compareIds.length);
  const favCount = useAppStore((s) => s.favouriteIds.length);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Palette.forest,
        tabBarInactiveTintColor: Palette.textMuted,
        tabBarStyle: {
          backgroundColor: Palette.white,
          borderTopColor: Palette.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, size }) => <Compass size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="favourites"
        options={{
          title: 'Favourites',
          tabBarBadge: favCount > 0 ? favCount : undefined,
          tabBarBadgeStyle: { backgroundColor: Palette.forest, fontSize: 10 },
          tabBarIcon: ({ color, size }) => <Heart size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="compare"
        options={{
          title: 'Compare',
          tabBarBadge: compareCount > 0 ? compareCount : undefined,
          tabBarBadgeStyle: { backgroundColor: Palette.forest, fontSize: 10 },
          tabBarIcon: ({ color, size }) => (
            <GitCompareArrows size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
