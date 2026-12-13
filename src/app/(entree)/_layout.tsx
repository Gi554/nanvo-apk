import { Stack } from "expo-router";

import { couleurs } from "@/ui/theme";

export default function Groupe() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: couleurs.bissap } }} />;
}
