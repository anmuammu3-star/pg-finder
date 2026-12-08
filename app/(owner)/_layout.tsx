import { Tabs } from 'expo-router';
import { LayoutDashboard, PlusCircle, User } from 'lucide-react-native';
import React from 'react';
import { Palette } from '@/constants/theme';

export default function OwnerTabsLayout() {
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
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <LayoutDashboard size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="add-pg"
        options={{
          title: 'Add PG',
          tabBarIcon: ({ color, size }) => (
            <PlusCircle size={size} color={color} />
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
      <Tabs.Screen
        name="edit-pg/[id]"
        options={{
          href: null,
          headerShown: true,
          title: 'Edit PG Listing',
          headerTintColor: Palette.forest,
          headerStyle: { backgroundColor: Palette.white },
        }}
      />
    </Tabs>
  );
}
