import { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useRouter, Href } from "expo-router";
import { LeadStatus } from "@/types/lead";
import LeadFormInputs, {
    type ResidenceType,
    type FormData,
} from "@/components/LeadFormInputs";

export type { FormData };

export function LeadForm({
    title,
    initial,
    status = "pending",
    onSave,
    saving = false,
    exitRoute,
    description,
    submitLabel = "Save lead",
    showStatus: showStatusProp,
    showExitButton = true,
    onComplete,
}: {
    title: string;
    initial: FormData;
    status?: LeadStatus;
    onSave: (data: FormData & { status?: LeadStatus }) => Promise<void>;
    saving?: boolean;
    exitRoute?: Href;
    description?: string;
    submitLabel?: string;
    showStatus?: boolean;
    showExitButton?: boolean;
    onComplete?: () => void;
}) {
    const router = useRouter();

    const [form, setForm] = useState<FormData>(() => ({
        phoneNumber: initial?.phoneNumber ?? "",
        name: initial?.name ?? "",
        idNumber: initial?.idNumber ?? "",
        dateToCall: initial?.dateToCall
            ? /^\d{4}-\d{2}-\d{2}$/.test(initial.dateToCall)
                ? `${initial.dateToCall}T09:00`
                : initial.dateToCall
            : "",
        location: initial?.location ?? "",
        residence: initial?.residence,
        package: initial?.package ?? "",
        estateName: initial?.estateName ?? "",
        apartmentName: initial?.apartmentName ?? "",
    }));
    const [currentStatus, setCurrentStatus] = useState(status);
    const [error, setError] = useState("");
    const showStatus = showStatusProp ?? title !== "Add lead";

    const [residenceType, setResidenceType] = useState<ResidenceType>(
        initial?.estateName?.trim()
            ? "estate"
            : initial?.apartmentName?.trim()
              ? "apartment"
              : "own compound"
    );

    // Update form fields
    const set = (key: keyof FormData, value: string) => {
        setForm((v) => ({ ...v, [key]: value }));
    };

    // Handle residence selection
    const selectResidence = (type: ResidenceType) => {
        setResidenceType(type);

        if (type === "estate") {
            set("apartmentName", "");
        } else if (type === "apartment") {
            set("estateName", "");
        } else {
            set("estateName", "");
            set("apartmentName", "");
        }
    };

    // Submit form
    const submit = async () => {
        setError("");
        if (!form.phoneNumber.trim()) {
            setError("Phone number is required.");
            return;
        }

        if (!form.dateToCall.trim()) {
            setError("Preferred contact date is required.");
            return;
        }

        try {
            const residence = form.estateName?.trim()
                ? "estate"
                : form.apartmentName?.trim()
                  ? "apartment"
                  : "ownCompound";
            await onSave({ ...form, residence, status: currentStatus });
            if (onComplete) {
                onComplete();
                return;
            }
            if (exitRoute) {
                router.navigate(exitRoute);
            } else {
                router.navigate("/");
            }
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Could not save your application.");
        }
    };

    // Exit form
    const handleExit = () => {
        if (exitRoute) {
            router.navigate(exitRoute);
        } else {
            router.navigate("/");
        }
    };

    return (
        <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                {/* Header */}
                <View style={styles.top}>
                    <View style={styles.heading}>
                        <Text style={styles.title}>{title}</Text>
                        {description ? <Text style={styles.description}>{description}</Text> : null}
                    </View>
                    {showExitButton && (
                        <Pressable onPress={handleExit} accessibilityRole="button">
                            <Text style={styles.cancel}>X</Text>
                        </Pressable>
                    )}
                </View>

                {/* Status */}
                {showStatus && (
                    <View style={styles.statusBox}>
                        <Text style={[styles.label, styles.statusTitle]}>Status</Text>

                        <View style={styles.statuses}>
                            {(
                                [
                                    "pending",
                                    "sold",
                                    "reversed",
                                    "abandoned",
                                ] as LeadStatus[]
                            ).map((s) => (
                                <Pressable
                                    key={s}
                                    onPress={() => setCurrentStatus(s)}
                                    style={[
                                        styles.status,
                                        currentStatus === s &&
                                            styles.statusActive,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.statusText,
                                            currentStatus === s &&
                                                styles.statusTextActive,
                                        ]}
                                    >
                                        {s}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
                    </View>
                )}

                {/* Form Inputs */}
                <LeadFormInputs
                    form={form}
                    onChange={set}
                    residenceType={residenceType}
                    onSelectResidence={selectResidence}
                />

                {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

                {/* Save */}
                <Pressable disabled={saving} onPress={submit} style={[styles.save, saving && styles.saveDisabled,]}>
                    <Text style={styles.saveText}>
                        {saving ? "Submitting…" : submitLabel}
                    </Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}


// Styles
const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    container: {
        padding: 20,
        paddingTop: 58,
        backgroundColor: "#F8FAFC",
        minHeight: "100%",
    },

    top: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    heading: { flex: 1 },

    cancel: {
        color: "red",
        fontSize: 20,
        fontWeight: "500",
        marginRight: 10,
    },

    title: {
        fontSize: 16,
        fontWeight: "800",
        color: "black",
        // backgroundColor: "#111827",
        paddingHorizontal: 15,
        // paddingVertical: 3,
    },
    description: { color: "#64748B", fontSize: 14, lineHeight: 20, marginTop: 6, paddingHorizontal: 15 },
    error: { color: "#B91C1C", fontSize: 13, lineHeight: 19, marginTop: 12, paddingHorizontal: 15 },

    label: {
        color: "#64748B",
        fontSize: 12,
        fontWeight: "700",
        marginBottom: 7,
    },

    // Status
    statusTitle: {marginLeft: 15 },
    statusBox: {
        marginBottom: 20,
    },

    statuses: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 7,
    },

    status: {
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 12,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },

    statusActive: {
        backgroundColor: "#111827",
        borderColor: "#111827",
    },

    statusText: {
        color: "#64748B",
        fontSize: 12,
        fontWeight: "700",
        textTransform: "capitalize",

    },

    statusTextActive: {
        color: "#FFFFFF",
    },

    // Save
    save: {
        marginTop: 20,
        height: 40,
        borderRadius: 18,
        backgroundColor: "#111827",
        alignItems: "center",
        justifyContent: "center",
    },

    saveDisabled: {
        opacity: 0.6,
    },

    saveText: {
        color: "#FFFFFF",
        fontWeight: "800",
        fontSize: 15,
    },
});

