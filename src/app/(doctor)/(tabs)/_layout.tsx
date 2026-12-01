import { Tabs } from 'expo-router';
import { CalendarBlank, House, UserCircle, UsersThree } from 'phosphor-react-native';
import React from 'react';
import { tabScreenOptions } from '../../../components/TabBarOptions';

export default function DoctorTabs() {
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen
        name="today"
        options={{ title: 'Today', tabBarIcon: ({ color, focused }) => <House size={24} color={String(color)} weight={focused ? 'fill' : 'regular'} /> }}
      />
      <Tabs.Screen
        name="schedule"
        options={{ title: 'Schedule', tabBarIcon: ({ color, focused }) => <CalendarBlank size={24} color={String(color)} weight={focused ? 'fill' : 'regular'} /> }}
      />
      <Tabs.Screen
        name="patients"
        options={{ title: 'Patients', tabBarIcon: ({ color, focused }) => <UsersThree size={24} color={String(color)} weight={focused ? 'fill' : 'regular'} /> }}
      />
      <Tabs.Screen
        name="account"
        options={{ title: 'Account', tabBarIcon: ({ color, focused }) => <UserCircle size={24} color={String(color)} weight={focused ? 'fill' : 'regular'} /> }}
      />
    </Tabs>
  );
}
