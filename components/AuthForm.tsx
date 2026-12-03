import { ReactNode } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    View
} from "react-native";

export function AuthPanel({ children }: { children: ReactNode }) {
    return (
        <KeyboardAvoidingView
            style={styles.screen}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <ScrollView contentContainerStyle={styles.scroll}>
                <View style={styles.card}>{children}</View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

export function AuthHeading({ title, description }: { title: string; description: string }) {
    return (
        <View style={styles.heading}>
            <Text style={styles.brand}>LEADGEN</Text>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
        </View>
    );
}

export function AuthInput({
    label,
    ...props
}: TextInputProps & { label: string }) {
    return (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
                {...props}
                style={[styles.input, props.style]}
                placeholderTextColor="#94A3B8"
                autoCapitalize={props.autoCapitalize ?? "none"}
            />
        </View>
    );
}

export function AuthButton({
    label,
    loading,
    onPress
}: {
    label: string;
    loading: boolean;
    onPress: () => void;
}) {
    return (
        <Pressable
            accessibilityRole="button"
            disabled={loading}
            onPress={onPress}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, loading && styles.disabled]}
        >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{label}</Text>}
        </Pressable>
    );
}

export function AuthNotice({ message, success = false }: { message: string; success?: boolean }) {
    if (!message) return null;
    return <Text accessibilityRole="alert" style={[styles.notice, success && styles.success]}>{message}</Text>;
}

export function AuthLink({ children, onPress }: { children: ReactNode; onPress: () => void }) {
    return (
        <Pressable accessibilityRole="link" onPress={onPress} style={styles.link}>
            <Text style={styles.linkText}>{children}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: "#F8FAFC" },
    scroll: { flexGrow: 1, justifyContent: "center", padding: 22 },
    card: {
        width: "100%",
        maxWidth: 430,
        alignSelf: "center",
        padding: 24,
        borderRadius: 22,
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#E2E8F0"
    },
    heading: { marginBottom: 26 },
    brand: { color: "#4F46E5", fontSize: 11, letterSpacing: 2, fontWeight: "800" },
    title: { color: "#0F172A", fontSize: 28, fontWeight: "800", marginTop: 8 },
    description: { color: "#64748B", fontSize: 14, lineHeight: 21, marginTop: 7 },
    field: { marginBottom: 16 },
    label: { color: "#334155", fontSize: 13, fontWeight: "700", marginBottom: 7 },
    input: {
        height: 50,
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 12,
        paddingHorizontal: 14,
        color: "#0F172A",
        fontSize: 15
    },
    button: {
        minHeight: 50,
        borderRadius: 13,
        backgroundColor: "#111827",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 6
    },
    buttonPressed: { opacity: 0.85 },
    disabled: { opacity: 0.65 },
    buttonText: { color: "#fff", fontWeight: "800", fontSize: 15 },
    notice: { color: "#B91C1C", fontSize: 13, lineHeight: 19, marginBottom: 14 },
    success: { color: "#047857" },
    link: { alignSelf: "center", paddingVertical: 13 },
    linkText: { color: "#4F46E5", fontSize: 14, fontWeight: "700" }
});
