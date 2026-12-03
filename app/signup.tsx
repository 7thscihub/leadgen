import { useState } from "react";
import { Link } from "expo-router";
import { AuthButton, AuthHeading, AuthInput, AuthNotice, AuthPanel } from "@/components/AuthForm";
import { useAuth } from "@/appwrite/AuthProvider";
import { authErrorMessage } from "@/appwrite/auth";

export default function SignupScreen() {
    const { signUp } = useAuth();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const submit = async () => {
        setError("");
        if (!name.trim() || !email.trim() || !password) {
            setError("Complete all fields to create your account.");
            return;
        }
        if (password.length < 8) {
            setError("Your password must be at least 8 characters.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        setLoading(true);
        try {
            await signUp(name.trim(), email.trim().toLowerCase(), password);
        } catch (reason) {
            setError(authErrorMessage(reason));
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPanel>
            <AuthHeading title="Create account" description="Sign up to start organizing your leads." />
            <AuthNotice message={error} />
            <AuthInput
                label="Full name"
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                textContentType="name"
                autoCapitalize="words"
                autoComplete="name"
                returnKeyType="next"
            />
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
                placeholder="At least 8 characters"
                secureTextEntry
                textContentType="newPassword"
                autoComplete="new-password"
                returnKeyType="next"
            />
            <AuthInput
                label="Confirm password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Enter your password again"
                secureTextEntry
                textContentType="newPassword"
                autoComplete="new-password"
                onSubmitEditing={submit}
            />
            <AuthButton label="Create account" loading={loading} onPress={submit} />
            <Link href="/login" style={{ alignSelf: "center", marginTop: 18, color: "#4F46E5", fontWeight: "700" }}>
                Already have an account? Log in
            </Link>
        </AuthPanel>
    );
}
