import { useState } from "react";
import { Link } from "expo-router";
import { AuthButton, AuthHeading, AuthInput, AuthNotice, AuthPanel } from "@/components/AuthForm";
import { authErrorMessage, resetPasswordWithOtp, sendPasswordResetOtp } from "@/appwrite/auth";

export default function ResetPasswordScreen() {
    const [email, setEmail] = useState("");
    const [userId, setUserId] = useState("");
    const [otp, setOtp] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [loading, setLoading] = useState(false);
    const [complete, setComplete] = useState(false);

    const requestCode = async () => {
        setError("");
        setNotice("");
        if (!email.trim()) {
            setError("Enter the email address for your account.");
            return;
        }
        setLoading(true);
        try {
            setUserId(await sendPasswordResetOtp(email.trim().toLowerCase()));
            setNotice("A 6-digit recovery code was sent to your email. It expires in 15 minutes.");
        } catch (reason) {
            setError(authErrorMessage(reason));
        } finally {
            setLoading(false);
        }
    };

    const submitReset = async () => {
        setError("");
        setNotice("");
        if (!/^\d{6}$/.test(otp)) {
            setError("Enter the 6-digit code from your email.");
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
            await resetPasswordWithOtp(userId, otp, password);
            setComplete(true);
            setNotice("Your password has been updated. You can now log in.");
        } catch (reason) {
            setError(authErrorMessage(reason));
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthPanel>
            <AuthHeading
                title={complete ? "Password updated" : "Reset password"}
                description={complete
                    ? "Your account is ready to use again."
                    : "We'll email you a recovery code to reset your password."}
            />
            <AuthNotice message={error} />
            <AuthNotice message={notice} success />
            {!userId && !complete ? (
                <>
                    <AuthInput
                        label="Email"
                        value={email}
                        onChangeText={setEmail}
                        placeholder="you@example.com"
                        keyboardType="email-address"
                        textContentType="emailAddress"
                        autoComplete="email"
                        onSubmitEditing={requestCode}
                    />
                    <AuthButton label="Send recovery code" loading={loading} onPress={requestCode} />
                </>
            ) : null}
            {userId && !complete ? (
                <>
                    <AuthInput
                        label="6-digit recovery code"
                        value={otp}
                        onChangeText={setOtp}
                        placeholder="123456"
                        keyboardType="number-pad"
                        maxLength={6}
                        textContentType="oneTimeCode"
                    />
                    <AuthInput
                        label="New password"
                        value={password}
                        onChangeText={setPassword}
                        placeholder="At least 8 characters"
                        secureTextEntry
                        textContentType="newPassword"
                        autoComplete="new-password"
                    />
                    <AuthInput
                        label="Confirm new password"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        placeholder="Enter your password again"
                        secureTextEntry
                        textContentType="newPassword"
                        autoComplete="new-password"
                        onSubmitEditing={submitReset}
                    />
                    <AuthButton label="Update password" loading={loading} onPress={submitReset} />
                </>
            ) : null}
            <Link href="/login" style={{ alignSelf: "center", marginTop: 18, color: "#4F46E5", fontWeight: "700" }}>
                Back to log in
            </Link>
        </AuthPanel>
    );
}
