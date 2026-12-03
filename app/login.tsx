import { useState } from "react";
import { Link } from "expo-router";
import { AuthButton, AuthHeading, AuthInput, AuthNotice, AuthPanel } from "@/components/AuthForm";
import { useAuth } from "@/appwrite/AuthProvider";
import { authErrorMessage } from "@/appwrite/auth";

export default function LoginScreen() {
    const { signIn } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const submit = async () => {
        setError("");
        if (!email.trim() || !password) {
            setError("Enter your email and password.");
            return;
        }
        setLoading(true);
        try {
            await signIn(email.trim().toLowerCase(), password);
        } catch (reason) {
            setError(authErrorMessage(reason));
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPanel>
            <AuthHeading title="Welcome back" description="Log in to manage your leads." />
            <AuthNotice message={error} />
            <AuthInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                textContentType="emailAddress"
                autoComplete="email"
                returnKeyType="next"
            />
            <AuthInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="Your password"
                secureTextEntry
                textContentType="password"
                autoComplete="current-password"
                onSubmitEditing={submit}
            />
            <AuthButton label="Log in" loading={loading} onPress={submit} />
            <Link href="/reset-password" style={{ alignSelf: "center", marginTop: 17, color: "#4F46E5", fontWeight: "700" }}>
                Forgot password?
            </Link>
            <Link href="/signup" style={{ alignSelf: "center", marginTop: 18, color: "#4F46E5", fontWeight: "700" }}>
                New to Leadgen? Create an account
            </Link>
        </AuthPanel>
    );
}
