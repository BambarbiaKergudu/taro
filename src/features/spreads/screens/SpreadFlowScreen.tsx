import { router, useNavigation } from "expo-router";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Keyboard, Platform, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  LinearTransition,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useConsentStore } from "@/kernel/consent/store";
import { type PositionId, type YesNo } from "@/kernel/catalog";
import { type DictionaryKey } from "@/kernel/i18n/dictionary";
import { useT } from "@/kernel/i18n/useT";
import { useProfileStore } from "@/kernel/profile/store";
import { Button, CardImage, FlipCard, Screen, Text, TextField, useTheme } from "@/kernel/ui";

import { refreshDayReading, useDayReadingStatus } from "../data/daySync";
import { cancelQuestionReading, loadQuestionReading, useQuestionReadingStatus } from "../data/questionReading";
import { cancelThreeReading, loadThreeReading, useThreeReadingStatus } from "../data/threeReading";
import { cancelYesNoReading, loadYesNoReading, useYesNoReadingStatus } from "../data/yesNoReading";
import { useSavedSpreads } from "../data/pendingSpread";
import { cardFor, useDayStore, useSessionStore } from "../data/store";
import { localDateKey } from "../rules/day";
import { dayProfileReady } from "../rules/personalDay";
import { isSchemeId } from "../rules/schemes";
import { ReadingConsent } from "./ReadingConsent";

const titleKey = {
  day: "spread.day.title",
  yesNo: "spread.yesNo.title",
  three: "spread.three.title",
  question: "spread.question.title",
} as const;

const positionKey: Record<PositionId, DictionaryKey> = {
  day: "position.day",
  yesNo: "position.yesNo",
  past: "position.past",
  present: "position.present",
  future: "position.future",
  situation: "position.situation",
  obstacle: "position.obstacle",
  advice: "position.advice",
};

const yesNoKey: Record<YesNo, DictionaryKey> = {
  yes: "yesNo.yes",
  no: "yesNo.no",
  caveat: "yesNo.yesWithCaveat",
};

export function SpreadFlowScreen({ scheme }: { scheme: string }) {
  const t = useT();
  const locale = useProfileStore((state) => state.locale);
  const deckId = useProfileStore((state) => state.deckId);
  const session = useSessionStore((state) => state.session);
  const begin = useSessionStore((state) => state.begin);
  const ask = useSessionStore((state) => state.ask);
  const openReading = useSessionStore((state) => state.openReading);
  const askAnother = useSessionStore((state) => state.askAnother);
  const reveal = useSessionStore((state) => state.reveal);
  const openedOn = useDayStore((state) => state.openedOn);
  const seenOn = useDayStore((state) => state.seenOn);
  const dayReading = useDayStore((state) => state.reading);
  const readingStatus = useDayReadingStatus((state) => state.status);
  const yesNoStatus = useYesNoReadingStatus((state) => state.status);
  const threeStatus = useThreeReadingStatus((state) => state.status);
  const questionStatus = useQuestionReadingStatus((state) => state.status);
  const profileName = useProfileStore((state) => state.name);
  const profileGender = useProfileStore((state) => state.gender);
  const birthYear = useProfileStore((state) => state.birthYear);
  const birthMonth = useProfileStore((state) => state.birthMonth);
  const birthDay = useProfileStore((state) => state.birthDay);
  const markDayOpened = useDayStore((state) => state.markDayOpened);
  const markDaySeen = useDayStore((state) => state.markDaySeen);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const askTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [dayStoreReady, setDayStoreReady] = useState(() => useDayStore.persist.hasHydrated());
  const [profileReady, setProfileReady] = useState(() => useProfileStore.persist.hasHydrated());
  const [consentReady, setConsentReady] = useState(() => useConsentStore.persist.hasHydrated());
  const [dismissedScheme, setDismissedScheme] = useState<string | null>(null);
  const [yesNoAsked, setYesNoAsked] = useState(false);
  const [threeAsked, setThreeAsked] = useState(false);
  const [questionAsked, setQuestionAsked] = useState(false);
  const consentDismissed = dismissedScheme === scheme;
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const insets = useSafeAreaInsets();
  const keyboardLift = useSharedValue(0);
  const [opened, setOpened] = useState<{ key: string; positions: string[] }>({ key: "", positions: [] });
  const [expanded, setExpanded] = useState<{
    position: string;
    frame: { x: number; y: number; width: number; height: number };
    phase: "open" | "close";
  } | null>(null);
  const screen = useWindowDimensions();
  const grow = useSharedValue(0);
  const origin = useSharedValue({ x: 0, y: 0, width: 1, height: 1 });
  const destination = useSharedValue({ x: 0, y: 0, width: 1, height: 1 });
  const growGeneration = useRef(0);
  const cardFrames = useRef<Record<string, { x: number; y: number; width: number; height: number }>>({});
  const today = localDateKey(new Date());
  const dayRevealed = openedOn === today;
  const profileFilled = dayProfileReady({
    name: profileName,
    gender: profileGender,
    birthYear,
    birthMonth,
    birthDay,
    birthHour: null,
    birthMinute: null,
    latitude: null,
    longitude: null,
  });
  const todayReading =
    dayReading && dayReading.date === today && session?.cards.some((card) => card.cardId === dayReading.cardId)
      ? dayReading
      : null;
  const layoutKey = session ? `${session.scheme}:${session.cards.map((card) => card.cardId).join(",")}` : "";
  if (opened.key !== layoutKey) {
    setOpened({
      key: layoutKey,
      positions: session?.cards.filter((card) => card.opened).map((card) => card.position) ?? [],
    });
    setExpanded(null);
  }
  const openPositions = opened.key === layoutKey ? opened.positions : [];

  useEffect(() => {
    const stops = [
      useDayStore.persist.hasHydrated() ? undefined : useDayStore.persist.onFinishHydration(() => setDayStoreReady(true)),
      useProfileStore.persist.hasHydrated()
        ? undefined
        : useProfileStore.persist.onFinishHydration(() => setProfileReady(true)),
      useConsentStore.persist.hasHydrated()
        ? undefined
        : useConsentStore.persist.onFinishHydration(() => setConsentReady(true)),
    ];
    return () => {
      for (const stop of stops) {
        stop?.();
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (askTimer.current) {
        clearTimeout(askTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    if (scheme === "day" && (!dayStoreReady || !profileReady || !profileFilled || !consentReady)) {
      return;
    }
    begin(scheme);
    if (scheme === "day") {
      refreshDayReading();
    }
  }, [begin, scheme, dayStoreReady, profileReady, profileFilled, consentReady]);

  const yesNoReady = Boolean(session?.scheme === "yesNo" && session.cards[0]?.shortText && session.cards[0]?.fullText);
  const requestYesNoReading = () => {
    setYesNoAsked(true);
    if (yesNoStatus === "consent") {
      setDismissedScheme(null);
      return;
    }
    void loadYesNoReading();
  };
  const askYesNoAnother = () => {
    cancelYesNoReading();
    setYesNoAsked(false);
    setQuestion("");
    askAnother();
  };
  const askAnotherQuestion = () => {
    const current = useSessionStore.getState().session?.scheme;
    if (current === "three") {
      cancelThreeReading();
    }
    if (current === "question") {
      cancelQuestionReading();
    }
    setQuestion("");
    setThreeAsked(false);
    setQuestionAsked(false);
    askAnother();
  };
  const threeReady = Boolean(
    session?.scheme === "three" &&
      session.cards.length === 3 &&
      session.cards.every((card) => card.shortText && card.fullText),
  );
  const requestThreeReading = () => {
    setThreeAsked(true);
    if (threeStatus === "consent") {
      setDismissedScheme(null);
      return;
    }
    void loadThreeReading();
  };

  const questionReady = Boolean(
    session?.scheme === "question" &&
      session.cards.length === 3 &&
      session.cards.every((card) => card.shortText && card.fullText),
  );
  const requestQuestionReading = () => {
    setQuestionAsked(true);
    if (questionStatus === "consent") {
      setDismissedScheme(null);
      return;
    }
    void loadQuestionReading();
  };

  useEffect(() => {
    if (!dayStoreReady || scheme !== "day" || seenOn === today) {
      return;
    }
    const timer = setTimeout(() => markDaySeen(today), 2000);
    return () => clearTimeout(timer);
  }, [dayStoreReady, scheme, seenOn, today, markDaySeen]);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const show = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hide = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const keyboardInset = Math.max(0, keyboardHeight - insets.bottom);
  useEffect(() => {
    keyboardLift.value = withTiming(keyboardInset, { duration: 200 });
  }, [keyboardInset, keyboardLift]);
  const keyboardStyle = useAnimatedStyle(() => ({
    paddingBottom: keyboardLift.value,
  }));
  const showDayLoader = dayStoreReady && profileReady && profileFilled && scheme === "day" && seenOn !== today;
  const consentStatus =
    scheme === "day" ? readingStatus : scheme === "yesNo" ? yesNoStatus : scheme === "three" ? threeStatus : questionStatus;
  const consentOpen =
    consentReady &&
    consentStatus === "consent" &&
    !consentDismissed &&
    (scheme !== "yesNo" || yesNoAsked) &&
    (scheme !== "three" || threeAsked) &&
    (scheme !== "question" || questionAsked);
  const reopenConsent = () => setDismissedScheme(null);
  const allowReading = () => {
    useConsentStore.getState().grant();
    setDismissedScheme(null);
    if (scheme === "day") {
      refreshDayReading();
      return;
    }
    if (scheme === "yesNo") {
      void loadYesNoReading();
      return;
    }
    if (scheme === "three") {
      void loadThreeReading();
      return;
    }
    void loadQuestionReading();
  };
  const theme = useTheme();
  const navigation = useNavigation() as unknown as {
    setOptions: (options: { gestureEnabled: boolean }) => void;
    addListener: (event: "beforeRemove", listener: (event: { preventDefault: () => void }) => void) => () => void;
  };
  const locked = asking || showDayLoader;

  useEffect(() => {
    navigation.setOptions({ gestureEnabled: !locked });
    if (!locked) {
      return;
    }
    const blockLeave = navigation.addListener("beforeRemove", (event) => {
      event.preventDefault();
    });
    const blockBack = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => {
      blockLeave();
      blockBack.remove();
      navigation.setOptions({ gestureEnabled: true });
    };
  }, [locked, navigation]);

  const expandedCard =
    session && session.stage === "layout" && expanded
      ? session.cards.find((card) => card.position === expanded.position)
      : undefined;

  const finishClose = (token: number) => {
    if (token === growGeneration.current) {
      setExpanded(null);
    }
  };

  useEffect(() => {
    if (!expanded) {
      return;
    }
    const generation = growGeneration.current + 1;
    growGeneration.current = generation;
    if (expanded.phase === "open") {
      let width = screen.width * 0.9;
      let height = width * 1.5;
      if (height > screen.height * 0.9) {
        height = screen.height * 0.9;
        width = height / 1.5;
      }
      origin.value = expanded.frame;
      destination.value = {
        x: (screen.width - width) / 2,
        y: (screen.height - height) / 2,
        width,
        height,
      };
      grow.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) });
      return;
    }
    const token = generation;
    grow.value = withTiming(0, { duration: 200, easing: Easing.in(Easing.cubic) }, (finished) => {
      if (finished) {
        runOnJS(finishClose)(token);
      }
    });
  }, [destination, expanded, grow, origin, screen.height, screen.width]);

  const grownStyle = useAnimatedStyle(() => ({
    position: "absolute",
    left: origin.value.x + (destination.value.x - origin.value.x) * grow.value,
    top: origin.value.y + (destination.value.y - origin.value.y) * grow.value,
    width: origin.value.width + (destination.value.width - origin.value.width) * grow.value,
    height: origin.value.height + (destination.value.height - origin.value.height) * grow.value,
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: grow.value,
  }));

  const openCard = (position: string) => {
    const frame = cardFrames.current[position];
    if (!frame) {
      return;
    }
    setExpanded({ position, frame, phase: "open" });
  };

  const closeCard = () => {
    setExpanded((current) => (current && current.phase === "open" ? { ...current, phase: "close" } : current));
  };

  const cover = (content: ReactNode) => (
    <View style={styles.fill}>
      {content}
      {expandedCard ? (
        <View style={styles.expanded} pointerEvents="box-none">
          <Animated.View pointerEvents="none" style={[styles.expandedBackdrop, backdropStyle]} />
          <Animated.View style={[grownStyle, styles.grownCard]}>
            <CardImage deckId={deckId} cardId={expandedCard.cardId} style={styles.grownImage} />
            <Pressable style={StyleSheet.absoluteFill} onPress={closeCard} />
          </Animated.View>
        </View>
      ) : null}
      {asking || showDayLoader ? (
        <View pointerEvents="auto" style={styles.loader}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      ) : null}
      {consentOpen ? <ReadingConsent onAgree={allowReading} onDecline={() => setDismissedScheme(scheme)} /> : null}
    </View>
  );

  if (scheme === "day" && dayStoreReady && profileReady && !profileFilled) {
    return cover(
      <Screen>
        <View style={{ gap: 16 }}>
          <Text size="title">{t("spread.day.title")}</Text>
          <Text>{t("spread.day.profile")}</Text>
          <Button label={t("account.title")} variant="gradient" onPress={() => router.push("/account")} />
        </View>
      </Screen>,
    );
  }

  if (!isSchemeId(scheme) || !session || session.scheme !== scheme) {
    return cover(
      <Screen>{null}</Screen>,
    );
  }

  const allOpen = session.cards.every(
    (card) => (session.scheme === "day" && dayRevealed) || openPositions.includes(card.position),
  );

  if (session.stage === "question") {
    const keyboardOpen = keyboardHeight > 0;
    const move = LinearTransition.duration(200);
    return cover(
      <Screen>
        <Animated.View style={[{ flex: 1 }, keyboardStyle]}>
          <Text size="title">{t(titleKey[session.scheme])}</Text>
          <Animated.View layout={move} style={{ flex: 1 }} />
          <Animated.View layout={move} style={{ gap: 6 }}>
            <TextField
              value={question}
              onChangeText={setQuestion}
              placeholder={t("common.question")}
              multiline
              maxLength={100}
              style={{ height: 144 }}
            />
            <Text size="caption" tone="muted">
              {t("spread.questionLimit")}
            </Text>
          </Animated.View>
          <Animated.View layout={move} style={keyboardOpen ? { height: 12 } : { flex: 1 }} />
          <Animated.View layout={move}>
            <Button
              label={t("spread.ask")}
              variant="gradient"
              onPress={() => {
                if (asking || question.trim().length === 0) {
                  return;
                }
                Keyboard.dismiss();
                setAsking(true);
                askTimer.current = setTimeout(() => {
                  ask(question);
                  setAsking(false);
                }, 2000);
              }}
              disabled={question.trim().length === 0 || asking}
            />
          </Animated.View>
        </Animated.View>
      </Screen>,
    );
  }

  if (session.stage === "layout" && (session.scheme === "three" || session.scheme === "question")) {
    return cover(
      <Screen scroll={(session.scheme === "three" && threeReady) || (session.scheme === "question" && questionReady)}>
        <View style={{ gap: 8 }}>
          <Text size="title">{t(titleKey[session.scheme])}</Text>
          {session.question ? <Text tone="muted">{session.question}</Text> : null}
          <Text tone="muted">{t("spread.flip")}</Text>
        </View>
        <View
          style={[
            styles.diagonal,
            (session.scheme === "three" && threeReady) || (session.scheme === "question" && questionReady)
              ? styles.diagonalWithReading
              : null,
          ]}
        >
          {session.cards.map((drawn) => (
            <View key={drawn.position} style={[styles.diagonalCard, cardPlace(session.scheme, drawn.position)]}>
              <View
                onLayout={(event) => {
                  const node = event.currentTarget as {
                    measureInWindow?: (
                      callback: (x: number, y: number, width: number, height: number) => void,
                    ) => void;
                  };
                  node.measureInWindow?.((x, y, width, height) => {
                    cardFrames.current[drawn.position] = { x, y, width, height };
                  });
                }}
              >
                <FlipCard
                  deckId={deckId}
                  cardId={drawn.cardId}
                  onOpenPress={() => openCard(drawn.position)}
                  startsOpen={Boolean(drawn.opened)}
                  onRevealedChange={(isOpen) => {
                    if (!isOpen) {
                      return;
                    }
                    reveal(drawn.position);
                    setOpened((current) =>
                      current.positions.includes(drawn.position)
                        ? current
                        : { key: layoutKey, positions: [...current.positions, drawn.position] },
                    );
                  }}
                />
              </View>
              <Text size="caption" tone="muted" style={styles.diagonalCaption}>
                {t(positionKey[drawn.position])}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.readingSlot}>
          {(session.scheme === "three" && threeReady) || (session.scheme === "question" && questionReady) ? (
            <View style={{ gap: 8, marginBottom: 8 }}>
              {session.cards.map((drawn) => (
                <View key={drawn.position} style={{ gap: 2 }}>
                  <Text size="caption" tone="muted">
                    {t(positionKey[drawn.position])}
                  </Text>
                  <Text>{drawn.shortText}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {(session.scheme === "three" && threeReady) || (session.scheme === "question" && questionReady) ? (
            <Button label={t("spread.more")} variant="gradient" onPress={openReading} />
          ) : null}
          {session.scheme === "three" && !threeReady && threeStatus !== "loading" && threeStatus !== "error" && threeStatus !== "signedOut" ? (
            <Button label={t("spread.getReading")} variant="gradient" onPress={requestThreeReading} />
          ) : null}
          {session.scheme === "three" && !threeReady && (threeStatus === "signedOut" || threeStatus === "error" || threeStatus === "loading") ? (
            <DayReadingNotice status={threeStatus} onRetry={() => void loadThreeReading()} />
          ) : null}
          {session.scheme === "question" && !questionReady && questionStatus !== "loading" && questionStatus !== "error" && questionStatus !== "signedOut" ? (
            <Button label={t("spread.getReading")} variant="gradient" onPress={requestQuestionReading} />
          ) : null}
          {session.scheme === "question" && !questionReady && (questionStatus === "signedOut" || questionStatus === "error" || questionStatus === "loading") ? (
            <DayReadingNotice status={questionStatus} onRetry={() => void loadQuestionReading()} />
          ) : null}
          <AnotherQuestion onPress={askAnotherQuestion} />
        </View>
      </Screen>,
    );
  }

  return cover(
    <Screen scroll>
      <View style={{ gap: 20 }}>
        <Text size="title">{t(titleKey[session.scheme])}</Text>
        {session.question ? <Text tone="muted">{session.question}</Text> : null}
        {session.stage === "layout" ? (
          <View style={{ gap: 16 }}>
            <Text tone="muted">{t("spread.flip")}</Text>
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
              {session.cards.map((drawn) => (
                <View key={drawn.position} style={{ flex: 1, gap: 8 }}>
                  <FlipCard
                    deckId={deckId}
                    cardId={drawn.cardId}
                    startsOpen={(session.scheme === "day" && dayRevealed) || Boolean(drawn.opened)}
                    onRevealedChange={(isOpen) => {
                      if (!isOpen) {
                        return;
                      }
                      if (session.scheme !== "day") {
                        reveal(drawn.position);
                      }
                      setOpened((current) =>
                        current.positions.includes(drawn.position)
                          ? current
                          : { key: layoutKey, positions: [...current.positions, drawn.position] },
                      );
                      if (session.scheme === "day") {
                        markDayOpened(today);
                      }
                    }}
                  />
                  {drawn.position === "yesNo" ? (
                    openPositions.includes(drawn.position) ? (
                      <Text size="caption">
                        <Text size="caption" tone="muted">
                          {t("position.yesNo")}
                        </Text>
                        {` ${t(yesNoKey[cardFor(drawn.cardId).yesNo])}`}
                      </Text>
                    ) : null
                  ) : (
                    <Text size="caption" tone="muted">
                      {t(positionKey[drawn.position])}
                    </Text>
                  )}
                  {personalText(session.scheme, drawn, todayReading) &&
                  (session.scheme !== "day" || dayRevealed || openPositions.includes(drawn.position)) ? (
                    <View style={{ gap: 4 }}>
                      <Text size="caption" tone="muted">
                        {t("spread.day.short")}
                      </Text>
                      <Text>{personalText(session.scheme, drawn, todayReading)?.shortText}</Text>
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
            {session.scheme !== "yesNo" && allOpen && readingReady(session.scheme, todayReading, yesNoReady) ? (
              <Button label={t("spread.reading")} variant="gradient" onPress={openReading} />
            ) : null}
            {session.scheme === "yesNo" && yesNoReady && allOpen ? (
              <Button label={t("spread.more")} variant="gradient" onPress={openReading} />
            ) : null}
            {session.scheme === "day" && !todayReading && (allOpen || readingStatus === "consent") ? (
              <DayReadingNotice
                status={readingStatus}
                onRetry={readingStatus === "consent" ? reopenConsent : refreshDayReading}
              />
            ) : null}
            {session.scheme === "yesNo" && !yesNoReady && yesNoStatus !== "loading" && yesNoStatus !== "error" && yesNoStatus !== "signedOut" ? (
              <Button label={t("spread.getReading")} variant="gradient" onPress={requestYesNoReading} />
            ) : null}
            {session.scheme === "yesNo" && !yesNoReady && (yesNoStatus === "signedOut" || yesNoStatus === "error" || yesNoStatus === "loading") ? (
              <DayReadingNotice status={yesNoStatus} onRetry={() => void loadYesNoReading()} />
            ) : null}
            {session.scheme === "yesNo" ? <AnotherQuestion onPress={askYesNoAnother} /> : null}
          </View>
        ) : null}
        {session.stage === "result" ? (
          <View style={{ gap: 24 }}>
            {session.cards.map((drawn) => {
              const card = cardFor(drawn.cardId);
              return (
                <View key={drawn.position} style={{ gap: 8 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                    <Text tone="accent">{t(positionKey[drawn.position])}</Text>
                    {drawn.position === "yesNo" ? <Text size="title">{t(yesNoKey[card.yesNo])}</Text> : null}
                  </View>
                  <Text>{card.name[locale]}</Text>
                  <CardImage deckId={deckId} cardId={card.id} style={{ width: "70%", alignSelf: "center" }} />
                  {personalText(session.scheme, drawn, todayReading) ? (
                    <View style={{ gap: 8 }}>
                      <Text size="caption" tone="muted">
                        {t("spread.day.short")}
                      </Text>
                      <Text>{personalText(session.scheme, drawn, todayReading)?.shortText}</Text>
                      <Text size="caption" tone="muted">
                        {t("spread.day.full")}
                      </Text>
                      <Text>{personalText(session.scheme, drawn, todayReading)?.fullText}</Text>
                    </View>
                  ) : session.scheme === "yesNo" || session.scheme === "three" || session.scheme === "question" ? null : (
                    <Text>{card.readings[drawn.position][locale]}</Text>
                  )}
                </View>
              );
            })}
            {session.scheme === "yesNo" || session.scheme === "three" || session.scheme === "question" ? (
              <AnotherQuestion onPress={session.scheme === "yesNo" ? askYesNoAnother : askAnotherQuestion} />
            ) : null}
          </View>
        ) : null}
      </View>
    </Screen>,
    );
}

function readingReady(
  scheme: string,
  todayReading: { shortText: string; fullText: string } | null,
  yesNoReady: boolean,
): boolean {
  if (scheme === "day") {
    return todayReading !== null;
  }
  if (scheme === "yesNo") {
    return yesNoReady;
  }
  return true;
}

function personalText(
  scheme: string,
  drawn: { shortText?: string; fullText?: string },
  todayReading: { shortText: string; fullText: string } | null,
): { shortText: string; fullText: string } | null {
  if (scheme === "day") {
    return todayReading;
  }
  if (drawn.shortText && drawn.fullText) {
    return { shortText: drawn.shortText, fullText: drawn.fullText };
  }
  return null;
}

function AnotherQuestion({ onPress }: { onPress: () => void }) {
  const t = useT();
  return <Button label={t("spread.anotherQuestion")} variant="gradient" onPress={onPress} />;
}

function DayReadingNotice({
  status,
  onRetry,
}: {
  status: "idle" | "loading" | "ready" | "error" | "signedOut" | "consent";
  onRetry: () => void;
}) {
  const t = useT();
  if (status === "consent") {
    return (
      <View style={{ gap: 12 }}>
        <Text>{t("settings.consent.waiting")}</Text>
        <Button label={t("settings.consent.review")} variant="gradient" onPress={onRetry} />
      </View>
    );
  }
  if (status === "signedOut") {
    return (
      <View style={{ gap: 12 }}>
        <Text>{t("spread.day.signIn")}</Text>
        <Button
          label={t("account.signIn")}
          variant="gradient"
          onPress={() => {
            const current = useSessionStore.getState().session;
            if (current && (current.scheme === "yesNo" || current.scheme === "three" || current.scheme === "question")) {
              useSavedSpreads.getState().markReturn(current.scheme);
            }
            router.push("/account");
          }}
        />
      </View>
    );
  }
  if (status === "error") {
    return (
      <View style={{ gap: 12 }}>
        <Text>{t("spread.day.failed")}</Text>
        <Button label={t("spread.day.retry")} variant="gradient" onPress={onRetry} />
      </View>
    );
  }
  return <Text tone="muted">{t("spread.day.preparing")}</Text>;
}

const threePlace = {
  past: { left: 0, top: "31%", transform: [{ translateY: 48 }], zIndex: 1 },
  present: { left: "31%", top: "31%", zIndex: 2 },
  future: { right: 0, top: "31%", transform: [{ translateY: -48 }], zIndex: 3 },
} as const;

const questionPlace = {
  situation: { left: 0, top: "50%", width: "32%", transform: [{ translateY: "-50%" }], zIndex: 1 },
  obstacle: { left: "34%", top: "42%", width: "32%", transform: [{ translateY: "-50%" }], zIndex: 2 },
  advice: { right: 0, top: "50%", width: "32%", transform: [{ translateY: "-50%" }], zIndex: 1 },
} as const;

function cardPlace(scheme: string, position: string) {
  if (scheme === "question" && (position === "situation" || position === "obstacle" || position === "advice")) {
    return questionPlace[position];
  }
  if (position === "past" || position === "present" || position === "future") {
    return threePlace[position];
  }
  return threePlace.past;
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  diagonal: {
    flex: 1,
    marginTop: 12,
  },
  diagonalWithReading: {
    flex: 0,
    height: 420,
  },
  diagonalCard: {
    position: "absolute",
    width: "38%",
    gap: 6,
  },
  diagonalCaption: {
    textAlign: "center",
  },
  readingSlot: {
    minHeight: 48,
    marginTop: 8,
  },
  expanded: {
    ...StyleSheet.absoluteFill,
    zIndex: 4,
  },
  expandedBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(7, 11, 24, 0.88)",
  },
  grownCard: {
    overflow: "hidden",
    borderRadius: 12,
  },
  grownImage: {
    width: "100%",
    height: "100%",
    aspectRatio: undefined,
  },
  loader: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(7, 11, 24, 0.72)",
  },
});
