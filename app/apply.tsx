import { useState, type ReactNode } from "react";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { LeadForm, type FormData } from "@/components/LeadForm";
import { submitPublicLead } from "@/services/forms";
import { todayNairobi } from "@/utils/date";

export default function PublicApplication() {
    const params = useLocalSearchParams<{ token?: string | string[] }>();
    const token = Array.isArray(params.token) ? params.token[0] : params.token;
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
        return (
            <PublicPage>
                <Text style={styles.title}>Application link unavailable</Text>
                <Text style={styles.message}>Ask the person who shared this link for a new one.</Text>
            </PublicPage>
        );
    }

    if (submitted) {
        return (
            <PublicPage>
                <Text style={styles.eyebrow}>LEADGEN</Text>
                <Text style={styles.title}>Application received</Text>
                <Text style={styles.message}>Thank you. The Wi-Fi representative will contact you soon.</Text>
            </PublicPage>
        );
    }

    const submit = async (data: FormData) => {
        setSubmitting(true);
        try {
            await submitPublicLead(token, data);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <LeadForm
            title="Apply for Wi-Fi"
            description="Complete the form and a representative will get in touch."
            initial={{
                phoneNumber: "",
                name: "",
                idNumber: "",
                dateToCall: todayNairobi(),
                location: "",
                package: "",
                estateName: "",
                apartmentName: "",
            }}
            onSave={submit}
            onComplete={() => setSubmitted(true)}
            saving={submitting}
            submitLabel="Send application"
            showStatus={false}
            showExitButton={false}
        />
    );
}

function PublicPage({ children }: { children: ReactNode }) {
    return <View style={styles.page}>{children}</View>;
}

const styles = StyleSheet.create({
    page: {
        flex: 1,
        justifyContent: "center",
        backgroundColor: "#F8FAFC",
        padding: 28,
    },
    eyebrow: { color: "#4F46E5", fontSize: 11, letterSpacing: 2, fontWeight: "800" },
    title: { color: "#0F172A", fontSize: 26, fontWeight: "800", marginTop: 8 },
    message: { color: "#64748B", fontSize: 15, lineHeight: 22, marginTop: 10 },
});
