import { Tabs } from 'expo-router';
import { CalendarBlank, ChatCircleDots, HeartStraight, House, MagnifyingGlass } from 'phosphor-react-native';
import React from 'react';
import { tabScreenOptions } from '../../../components/TabBarOptions';

export default function PatientTabs() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen
        name="home"
        options={{ title: 'Home', tabBarIcon: ({ color, focused }) => <House size={24} color={String(color)} weight={focused ? 'fill' : 'regular'} /> }}
      />
      <Tabs.Screen
        name="assistant"
        options={{ title: 'Ask Aido', tabBarIcon: ({ color, focused }) => <ChatCircleDots size={24} color={String(color)} weight={focused ? 'fill' : 'regular'} /> }}
      />
      <Tabs.Screen
        name="doctors"
        options={{ title: 'Doctors', tabBarIcon: ({ color, focused }) => <MagnifyingGlass size={24} color={String(color)} weight={focused ? 'bold' : 'regular'} /> }}
      />
      <Tabs.Screen
        name="appointments"
        options={{ title: 'Visits', tabBarIcon: ({ color, focused }) => <CalendarBlank size={24} color={String(color)} weight={focused ? 'fill' : 'regular'} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: ({ color, focused }) => <HeartStraight size={24} color={String(color)} weight={focused ? 'fill' : 'regular'} /> }}
      />
    </Tabs>
  );
}
