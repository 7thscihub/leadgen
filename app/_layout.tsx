import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { reconcileLeadReminders } from "@/services/notifications";
import { registerPushDevice } from "@/services/push";
import { importPublicLead } from "@/services/leads";
import * as Notifications from "expo-notifications";
import { AuthProvider, useAuth } from "@/appwrite/AuthProvider";

export default function Layout() {
  const segments = useSegments();
  if (segments[0] === "apply") {
    return (
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#F8FAFC" }
        }}
      />
    );
  }

  return (
    <AuthProvider>
      <AuthenticatedLayout />
    </AuthProvider>
  );
}

function AuthenticatedLayout() {
  const { user, loading, error, retry } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    reconcileLeadReminders().catch(console.warn);

    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener(async (response) => {
        const data = response.notification.request.content.data as any;
        if (data?.type !== "new_lead" || !data?.submissionId || !data?.phoneNumber) return;

        await importPublicLead({
          submissionId: String(data.submissionId),
          phoneNumber: String(data.phoneNumber),
          name: data.name ? String(data.name) : "",
          location: data.location ? String(data.location) : "",
          package: data.package ? String(data.package) : "",
          estateName: data.estateName ? String(data.estateName) : "",
          apartmentName: data.apartmentName ? String(data.apartmentName) : "",
          dateToCall: ""
        });
      });

    return () => responseSubscription.remove();
  }, []);

  useEffect(() => {
    if (user) registerPushDevice().catch(console.warn);
  }, [user]);

  useEffect(() => {
    if (loading || error) return;
    const isAuthRoute = ["login", "signup", "reset-password"].includes(segments[0] ?? "");
    if (!user && !isAuthRoute) router.replace("/login");
    if (user && isAuthRoute) router.replace("/");
  }, [user, loading, error, segments, router]);

  if (loading) {
    return (
      <View style={gateStyles.container}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={gateStyles.container}>
        <Text style={gateStyles.title}>Unable to connect to Appwrite</Text>
        <Text style={gateStyles.message}>{error}</Text>
        <Pressable onPress={() => void retry()} style={gateStyles.button}>
          <Text style={gateStyles.buttonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  const isAuthRoute = ["login", "signup", "reset-password"].includes(segments[0] ?? "");
  if ((!user && !isAuthRoute) || (user && isAuthRoute)) {
    return (
      <View style={gateStyles.container}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#F8FAFC" }
      }}
    />
  );
}

const gateStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC", alignItems: "center", justifyContent: "center", padding: 24 },
  title: { color: "#0F172A", fontSize: 20, fontWeight: "800", textAlign: "center" },
  message: { color: "#64748B", textAlign: "center", marginTop: 10, lineHeight: 20 },
  button: { backgroundColor: "#111827", borderRadius: 12, paddingHorizontal: 22, paddingVertical: 13, marginTop: 22 },
  buttonText: { color: "#fff", fontWeight: "800" }
});
