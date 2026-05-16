import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

function TabIcon({
  name,
  label,
  focused,
}: {
  name: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  focused: boolean;
}) {
  return (
    <View style={{ alignItems: 'center', paddingTop: 4 }}>
      <Ionicons name={name} size={24} color={focused ? '#6366f1' : '#9ca3af'} />
      <Text
        style={{
          fontSize: 10,
          marginTop: 2,
          color: focused ? '#6366f1' : '#9ca3af',
          fontWeight: focused ? '700' : '500',
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#f1f5f9',
          borderTopWidth: 1,
          height: 68,
          paddingBottom: 6,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },
      }}
    >
      <Tabs.Screen
        name="boards"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="grid-outline" label="Board" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="list"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="list-outline" label="List" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
