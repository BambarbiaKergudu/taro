import { NativeTabs } from "expo-router/native-tabs";

import { useT } from "@/kernel/i18n/useT";

export default function TabsLayout() {
  const t = useT();
  return (
    <NativeTabs unstable_nativeProps={{ nativeContainerStyle: { backgroundColor: "transparent" } }}>
      <NativeTabs.Trigger name="index" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>{t("nav.spreads")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="rectangle.stack" md="style" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="reference" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>{t("nav.reference")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="book" md="menu-book" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="journal" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>{t("nav.journal")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="bookmark" md="auto-stories" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>{t("nav.settings")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gearshape" md="settings" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
