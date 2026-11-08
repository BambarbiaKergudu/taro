import { useEffect, useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, BackHandler, Modal, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { router, useNavigation } from "expo-router";

import { type DictionaryKey } from "@/kernel/i18n/dictionary";
import { useT } from "@/kernel/i18n/useT";
import { useProfileStore, type Gender } from "@/kernel/profile/store";
import { Button, Text, TextField, useTheme } from "@/kernel/ui";

import { useAccountStore } from "../data/store";

import {
  canEditPreciseBirth,
  coordinateDraft,
  daysInMonth,
  parseDay,
  parseHour,
  parseLatitude,
  parseLongitude,
  parseMinute,
  parseMonth,
  parseYear,
  profileErrors,
  savedEmail,
  type ProfileField,
} from "../rules/profile";

function text(value: number | null): string {
  return value === null ? "" : String(value);
}

const monthNames = [
  "month.january",
  "month.february",
  "month.march",
  "month.april",
  "month.may",
  "month.june",
  "month.july",
  "month.august",
  "month.september",
  "month.october",
  "month.november",
  "month.december",
] as const satisfies readonly DictionaryKey[];

const errorKey = {
  name: "account.invalidName",
  gender: "account.invalidGender",
  year: "account.invalidDate",
  month: "account.invalidDate",
  day: "account.invalidDate",
  email: "account.invalidEmail",
  hour: "account.invalidHour",
  minute: "account.invalidMinute",
  latitude: "account.invalidLatitude",
  longitude: "account.invalidLongitude",
} as const satisfies Record<ProfileField, DictionaryKey>;

export function ProfileForm({ signedIn }: { signedIn: boolean }) {
  const t = useT();
  const profile = useProfileStore.getState();
  const setName = useProfileStore((state) => state.setName);
  const setEmail = useProfileStore((state) => state.setEmail);
  const setGender = useProfileStore((state) => state.setGender);
  const setBirthYear = useProfileStore((state) => state.setBirthYear);
  const setBirthMonth = useProfileStore((state) => state.setBirthMonth);
  const setBirthDay = useProfileStore((state) => state.setBirthDay);
  const setBirthHour = useProfileStore((state) => state.setBirthHour);
  const setBirthMinute = useProfileStore((state) => state.setBirthMinute);
  const setLatitude = useProfileStore((state) => state.setLatitude);
  const setLongitude = useProfileStore((state) => state.setLongitude);
  const sendCode = useAccountStore((state) => state.sendCode);
  const storedEmail = useProfileStore((state) => state.email);
  const [name, setNameText] = useState(profile.name);
  const [gender, setGenderChoice] = useState<Gender | null>(profile.gender);
  const [year, setYear] = useState(() => text(profile.birthYear));
  const [month, setMonth] = useState(() => text(profile.birthMonth));
  const [day, setDay] = useState(() => text(profile.birthDay));
  const [email, setEmailText] = useState(profile.email);
  const [hour, setHour] = useState(() => text(profile.birthHour));
  const [minute, setMinute] = useState(() => text(profile.birthMinute));
  const [latitude, setLatitudeText] = useState(() => text(profile.latitude));
  const [longitude, setLongitudeText] = useState(() => text(profile.longitude));
  const [errors, setErrors] = useState<ProfileField[]>([]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<"saved" | "mailed" | null>(null);
  const [failed, setFailed] = useState(false);
  const allowLeave = useRef(false);
  const theme = useTheme();
  const navigation = useNavigation();
  const precise = canEditPreciseBirth(signedIn);
  const nowYear = new Date().getFullYear();
  const years = Array.from({ length: nowYear - 1899 }, (_, index) => {
    const value = String(nowYear - index);
    return { value, label: value };
  });
  const months = monthNames.map((key, index) => ({ value: String(index + 1), label: t(key) }));
  const parsedMonth = parseMonth(month);
  const dayLimit = parsedMonth ? daysInMonth(parsedMonth, parseYear(year, nowYear)) : 31;
  const days = Array.from({ length: dayLimit }, (_, index) => {
    const value = String(index + 1);
    return { value, label: value };
  });
  const hours = Array.from({ length: 24 }, (_, index) => ({
    value: String(index),
    label: String(index).padStart(2, "0"),
  }));
  const minutes = Array.from({ length: 60 }, (_, index) => ({
    value: String(index),
    label: String(index).padStart(2, "0"),
  }));

  const draft = { name, gender, year, month, day, email, hour, minute, latitude, longitude, precise, nowYear };

  const change = (field: ProfileField | ProfileField[], update: () => void) => {
    const fields = Array.isArray(field) ? field : [field];
    setFailed(false);
    setErrors((current) => current.filter((item) => !fields.includes(item)));
    update();
  };

  const dateError = errors.some((item) => item === "year" || item === "month" || item === "day");

  useEffect(() => {
    if (!saving && notice === null) {
      return;
    }
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => true);
    const blockLeave = (
      navigation as unknown as {
        addListener: (event: "beforeRemove", handler: (event: { preventDefault: () => void }) => void) => () => void;
      }
    ).addListener("beforeRemove", (event) => {
      if (!allowLeave.current) {
        event.preventDefault();
      }
    });
    return () => {
      subscription.remove();
      blockLeave();
    };
  }, [navigation, saving, notice]);

  const save = async () => {
    const found = profileErrors(draft, storedEmail.trim() !== "");
    setErrors(found);
    setFailed(false);
    if (found.length > 0) {
      return;
    }
    const mailed = email.trim() !== "";
    const parsedYear = parseYear(year, nowYear);
    const parsedMonth = parseMonth(month);
    setName(name.trim());
    setEmail(mailed ? savedEmail(email) : "");
    setGender(gender);
    setBirthYear(parsedYear);
    setBirthMonth(parsedMonth);
    setBirthDay(parseDay(day, parsedMonth, parsedYear));
    if (precise) {
      setBirthHour(hour.trim() ? parseHour(hour) : null);
      setBirthMinute(minute.trim() ? parseMinute(minute) : null);
      setLatitude(latitude.trim() ? parseLatitude(latitude) : null);
      setLongitude(longitude.trim() ? parseLongitude(longitude) : null);
    }
    setSaving(true);
    try {
      const wait = new Promise((resolve) => setTimeout(resolve, 2000));
      if (mailed) {
        await Promise.all([sendCode(email), wait]);
      } else {
        await wait;
      }
      setNotice(mailed ? "mailed" : "saved");
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.form}>
      <Text tone="muted">{t("account.cardPrecision")}</Text>
      <Field error={errors.includes("name") ? t(errorKey.name) : null}>
        <TextField
          value={name}
          onChangeText={(value) => change("name", () => setNameText(value))}
          placeholder={t("account.name")}
          autoCapitalize="sentences"
          style={errors.includes("name") ? { borderColor: theme.danger } : undefined}
        />
      </Field>
      <Field error={errors.includes("gender") ? t(errorKey.gender) : null}>
        <View style={styles.row}>
          <Button
            label={t("account.female")}
            variant="gradient"
            selected={gender === "female"}
            onPress={() => change("gender", () => setGenderChoice(gender === "female" ? null : "female"))}
            style={[styles.choice, errors.includes("gender") ? { borderColor: theme.danger } : null]}
          />
          <Button
            label={t("account.male")}
            variant="gradient"
            selected={gender === "male"}
            onPress={() => change("gender", () => setGenderChoice(gender === "male" ? null : "male"))}
            style={[styles.choice, errors.includes("gender") ? { borderColor: theme.danger } : null]}
          />
        </View>
      </Field>
      <Field error={dateError ? t(errorKey.day) : null}>
        <View style={styles.row}>
          <OptionMenu
            placeholder={t("account.year")}
            value={year}
            options={years}
            onChange={(value) =>
              change(["year", "day"], () => {
                setYear(value);
                const nextYear = parseYear(value, nowYear);
                if (parsedMonth && Number(day) > daysInMonth(parsedMonth, nextYear)) {
                  setDay("");
                }
              })
            }
            style={[styles.year, errors.includes("year") ? { borderColor: theme.danger } : null]}
          />
          <OptionMenu
            placeholder={t("account.month")}
            value={month}
            options={months}
            onChange={(value) =>
              change(["month", "day"], () => {
                setMonth(value);
                const nextMonth = parseMonth(value);
                const limit = nextMonth ? daysInMonth(nextMonth, parseYear(year, nowYear)) : 31;
                if (Number(day) > limit) {
                  setDay("");
                }
              })
            }
            style={[styles.part, errors.includes("month") ? { borderColor: theme.danger } : null]}
          />
          <OptionMenu
            placeholder={t("account.day")}
            value={day}
            options={days}
            onChange={(value) => change("day", () => setDay(value))}
            style={[styles.part, errors.includes("day") ? { borderColor: theme.danger } : null]}
          />
        </View>
      </Field>
      <Field error={errors.includes("email") ? t(errorKey.email) : null}>
        <TextField
          value={email}
          onChangeText={(value) => change("email", () => setEmailText(value))}
          placeholder={t("account.email")}
          keyboardType="email-address"
          autoCapitalize="none"
          style={errors.includes("email") ? { borderColor: theme.danger } : undefined}
        />
      </Field>
      <View style={styles.locked}>
        <View style={styles.row}>
          <OptionMenu
            placeholder={t("account.hour")}
            value={hour}
            options={hours}
            disabled={!precise}
            onChange={(value) => change("hour", () => setHour(value))}
            style={[styles.part, errors.includes("hour") ? { borderColor: theme.danger } : null]}
          />
          <OptionMenu
            placeholder={t("account.minute")}
            value={minute}
            options={minutes}
            disabled={!precise}
            onChange={(value) => change("minute", () => setMinute(value))}
            style={[styles.part, errors.includes("minute") ? { borderColor: theme.danger } : null]}
          />
        </View>
        {!precise ? <Text tone="muted">{t("account.locked")}</Text> : null}
        {errors.includes("hour") ? <Text tone="danger">{t(errorKey.hour)}</Text> : null}
        {errors.includes("minute") ? <Text tone="danger">{t(errorKey.minute)}</Text> : null}
      </View>
      <Field
        error={
          errors.includes("latitude")
            ? latitude.trim()
              ? t(errorKey.latitude)
              : t("account.needLatitude")
            : null
        }
      >
        <TextField
          value={latitude}
          onChangeText={(value) => change("latitude", () => setLatitudeText(coordinateDraft(value)))}
          placeholder={t("account.latitude")}
          editable={precise}
          keyboardType="numbers-and-punctuation"
          autoCapitalize="none"
          style={errors.includes("latitude") ? { borderColor: theme.danger } : undefined}
        />
      </Field>
      {!precise ? <Text tone="muted">{t("account.locked")}</Text> : null}
      <Field
        error={
          errors.includes("longitude")
            ? longitude.trim()
              ? t(errorKey.longitude)
              : t("account.needLongitude")
            : null
        }
      >
        <TextField
          value={longitude}
          onChangeText={(value) => change("longitude", () => setLongitudeText(coordinateDraft(value)))}
          placeholder={t("account.longitude")}
          editable={precise}
          keyboardType="numbers-and-punctuation"
          autoCapitalize="none"
          style={errors.includes("longitude") ? { borderColor: theme.danger } : undefined}
        />
      </Field>
      {!precise ? <Text tone="muted">{t("account.locked")}</Text> : null}
      {precise ? <Text tone="muted">{t("account.coordinatesHint")}</Text> : null}
      <Button label={t("account.save")} variant="gradient" disabled={saving} onPress={() => void save()} />
      {failed ? <Text tone="danger">{t("account.failed")}</Text> : null}
      <Modal visible={saving} transparent animationType="fade" onRequestClose={() => undefined}>
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      </Modal>
      <Modal visible={notice !== null} transparent animationType="fade" onRequestClose={() => undefined}>
        <View style={styles.noticeBackdrop}>
          <View style={[styles.notice, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text size="title">{t("account.saved")}</Text>
            {notice === "mailed" ? <Text>{t("account.mailSent")}</Text> : null}
            <Button
              label={t("account.ok")}
              variant="gradient"
              onPress={() => {
                allowLeave.current = true;
                router.replace("/");
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

function OptionMenu({
  placeholder,
  value,
  options,
  onChange,
  disabled = false,
  style,
}: {
  placeholder: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  const anchor = useRef<{
    measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void;
  } | null>(null);
  const [frame, setFrame] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const selected = options.find((option) => option.value === value);

  return (
    <>
      <Pressable
        ref={anchor as never}
        accessibilityRole="button"
        onPress={() => {
          if (disabled) {
            return;
          }
          anchor.current?.measureInWindow((x, y, width, height) => {
            setFrame({ x, y, width, height });
          });
        }}
        style={[
          menuStyles.field,
          { backgroundColor: theme.surface, borderColor: theme.border, opacity: disabled ? 0.55 : 1 },
          style,
        ]}
      >
        <Text numberOfLines={1} tone={selected ? "primary" : "muted"} style={menuStyles.label}>
          {selected?.label ?? placeholder}
        </Text>
        <Text tone="muted">▾</Text>
      </Pressable>
      <Modal visible={frame !== null} transparent animationType="fade" onRequestClose={() => setFrame(null)}>
        <Pressable style={menuStyles.backdrop} onPress={() => setFrame(null)} />
        {frame ? (
          <View
            style={[
              menuStyles.menu,
              {
                top: frame.y + frame.height + 4,
                left: frame.x,
                width: frame.width,
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <ScrollView keyboardShouldPersistTaps="handled">
              {options.map((option) => (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  onPress={() => {
                    onChange(option.value);
                    setFrame(null);
                  }}
                  style={menuStyles.option}
                >
                  <Text tone={option.value === value ? "accent" : "primary"}>{option.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}
      </Modal>
    </>
  );
}

function Field({ error, children }: { error: string | null; children: ReactNode }) {
  return (
    <View style={styles.locked}>
      {children}
      {error ? <Text tone="danger">{error}</Text> : null}
    </View>
  );
}

const menuStyles = StyleSheet.create({
  field: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  label: {
    flexShrink: 1,
  },
  backdrop: {
    flex: 1,
  },
  menu: {
    position: "absolute",
    maxHeight: 240,
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  option: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});

const styles = StyleSheet.create({
  form: {
    marginTop: 24,
    gap: 12,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  choice: {
    flex: 1,
  },
  year: {
    flex: 1.4,
  },
  part: {
    flex: 1,
  },
  locked: {
    gap: 4,
  },
  loader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(7, 11, 24, 0.72)",
  },
  noticeBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "rgba(7, 11, 24, 0.72)",
  },
  notice: {
    width: "100%",
    gap: 16,
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
  },
});
