import { Stack, usePathname } from "expo-router";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AccountHeader, startAccount } from "@/features/account";
import { startJournal } from "@/features/journal";
import { startDaySync, startQuestionReading, startThreeReading, startYesNoReading } from "@/features/spreads";

export default function RootLayout() {
  const path = usePathname();
  useEffect(() => {
    startJournal();
    startDaySync();
    startYesNoReading();
    startThreeReading();
    startQuestionReading();
    startAccount();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <View style={{ flex: 1 }}>
          <Stack screenOptions={{ headerShown: false }} />
          {path === "/account" ? null : <AccountHeader />}
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
