import { FlashList } from "@shopify/flash-list";
import { Image } from "expo-image";
import { type ReactElement, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Text } from "./Text";
import { useTheme } from "./theme";

const buttonGradient = require("../../../assets/button-gradient.webp");

type Section<T> = {
  key: string;
  title: string;
  data: T[];
};

type CardGridProps<T> = {
  data?: T[];
  sections?: Section<T>[];
  numColumns?: number;
  keyExtractor: (item: T) => string;
  renderItem: (item: T) => ReactElement;
  onPressItem?: (item: T) => void;
  onPressSection?: (key: string) => void;
  isSectionOpen?: (key: string) => boolean;
  header?: ReactNode;
};

type Row<T> =
  | { kind: "header"; key: string; title: string }
  | { kind: "card"; key: string; item: T };

export function CardGrid<T>({
  data = [],
  sections,
  numColumns = 3,
  keyExtractor,
  renderItem,
  onPressItem,
  onPressSection,
  isSectionOpen,
  header,
}: CardGridProps<T>) {
  const theme = useTheme();
  const rows: Row<T>[] = sections
    ? sections.flatMap((section) => [
        { kind: "header" as const, key: section.key, title: section.title },
        ...section.data.map((item) => ({ kind: "card" as const, key: keyExtractor(item), item })),
      ])
    : data.map((item) => ({ kind: "card" as const, key: keyExtractor(item), item }));
  const stickyHeaderIndices = rows.flatMap((row, index) => (row.kind === "header" ? [index] : []));
  const sticky = {
    stickyHeaderIndices,
    stickyHeaderConfig: { hideRelatedCell: true },
  };

  return (
    <FlashList
      style={styles.list}
      data={rows}
      numColumns={numColumns}
      keyExtractor={(row) => row.key}
      getItemType={(row) => row.kind}
      extraData={isSectionOpen}
      {...sticky}
      ListHeaderComponent={header ? <View style={styles.header}>{header}</View> : null}
      overrideItemLayout={(layout, row, _index, maxColumns) => {
        if (row.kind === "header") {
          layout.span = maxColumns;
        }
      }}
      renderItem={({ item: row }) =>
        row.kind === "header" ? (
          onPressSection ? (
            <SectionHeader
              title={row.title}
              open={isSectionOpen?.(row.key) === true}
              borderColor={theme.border}
              labelColor={theme.onAccent}
              onPress={() => onPressSection(row.key)}
            />
          ) : (
            <Text size="title" style={styles.section}>
              {row.title}
            </Text>
          )
        ) : (
          <Pressable
            accessibilityRole="button"
            disabled={!onPressItem}
            onPress={() => onPressItem?.(row.item)}
            style={styles.cell}
          >
            {renderItem(row.item)}
          </Pressable>
        )
      }
    />
  );
}

function SectionHeader({
  title,
  open,
  borderColor,
  labelColor,
  onPress,
}: {
  title: string;
  open: boolean;
  borderColor: string;
  labelColor: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.sectionButton,
        { borderColor: open ? "#8E7B62" : borderColor, opacity: pressed ? 0.85 : open ? 1 : 0.72 },
      ]}
    >
      <Image source={buttonGradient} contentFit="cover" style={StyleSheet.absoluteFill} />
      <Text style={[styles.sectionLabel, { color: labelColor }]}>{title}</Text>
      <Text style={[styles.sectionChevron, { color: labelColor }]}>{open ? "▾" : "▸"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  header: {
    paddingBottom: 8,
  },
  section: {
    paddingTop: 16,
    paddingBottom: 8,
    paddingHorizontal: 6,
  },
  sectionButton: {
    height: 48,
    marginTop: 16,
    marginBottom: 8,
    marginHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },
  sectionLabel: {
    flex: 1,
    fontWeight: "600",
  },
  sectionChevron: {
    fontSize: 42,
    lineHeight: 42,
    height: 42,
    includeFontPadding: false,
    textAlignVertical: "center",
    transform: [{ translateY: 5 }],
  },
  cell: {
    flex: 1,
    padding: 6,
  },
});
