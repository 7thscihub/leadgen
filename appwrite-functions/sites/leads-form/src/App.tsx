import { useState, type ChangeEvent, type FormEvent } from "react";
import { getDates } from "./services/date-time";
import { submitLead } from "./services/appwrite";
import type { LeadData, Residence } from "./types/leads";

import "./App.css";

const getUserId = () => (
    new URLSearchParams(
        window.location.search
    ).get("agentId")?.trim() ?? ""
);

const initialLead: LeadData = {
    phoneNumber: "",
    name: "",
    idNumber: "",
    package: "",
    dateToCall: getDates(),
    location: "",
    estateName: "",
    apartmentName: "",
};


function App() {
    const [lead, setLead] = useState<LeadData>(initialLead);
    const [residenceType, setResidenceType] = useState<Residence>("estate");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [submitted, setSubmitted] = useState(false);

    const updateLead = (field: keyof LeadData) => (event: ChangeEvent<HTMLInputElement>) => {
        setLead((current) => ({ ...current, [field]: event.target.value }));
    };

    const selectResidence = (type: Residence) => {
        setResidenceType(type);
        setLead((current) => ({
        ...current,
        estateName: type === "estate" ? current.estateName : "",
        apartmentName: type === "apartment" ? current.apartmentName : "",
        }));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            const leadId = await submitLead({ ...lead, userID: getUserId() });
            console.log("Created Lead:", leadId);
            setSubmitted(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to submit form.");
        } finally {
            setSubmitting(false);
        }
    };


    if (submitted) {
        return (
        <main className="page">
            <section className="message-card" aria-labelledby="page-title">
            <p className="eyebrow">LEADGEN</p>
            <h1 id="page-title">Application received</h1>
            <p>Thank you. A Wi-Fi representative will contact you soon.</p>
            </section>
        </main>
        );
    }
    
    return (
        <main className="page">
        <section className="form-card" aria-labelledby="page-title">
            <header className="form-header">
            <p className="eyebrow">LEADGEN</p>
            <h1 id="page-title">Apply for Wi-Fi</h1>
            <p>Complete the form and a representative will get in touch.</p>
            </header>

            <form onSubmit={handleSubmit}>
            <div className="fields">
                <label>
                Phone number <span aria-hidden="true">*</span>
                <input
                    autoComplete="tel"
                    name="phoneNumber"
                    type="tel"
                    value={lead.phoneNumber}
                    onChange={updateLead("phoneNumber")}
                    required
                />
                </label>

                <label>
                Name
                <input
                    autoComplete="name"
                    name="name"
                    value={lead.name}
                    onChange={updateLead("name")}
                />
                </label>

                <label>
                ID number
                <input
                    name="idNumber"
                    value={lead.idNumber}
                    onChange={updateLead("idNumber")}
                />
                </label>

                <label>
                Package / issue
                <input
                    name="package"
                    value={lead.package}
                    onChange={updateLead("package")}
                />
                </label>

                <label>
                Date to call <span aria-hidden="true">*</span>
                <input
                    name="dateToCall"
                    type="date"
                    value={lead.dateToCall}
                    onChange={updateLead("dateToCall")}
                    required
                />
                </label>

                <label>
                Location
                <input
                    autoComplete="address-level2"
                    name="location"
                    placeholder="Enter location"
                    value={lead.location}
                    onChange={updateLead("location")}
                />
                </label>
            </div>

            <fieldset className="residence-options">
                <legend>Residence</legend>
                {([
                ["estate", "Estate"],
                ["apartment", "Apartment"],
                ["own compound", "Own compound"],
                ] as [Residence, string][]).map(([value, label]) => (
                <label className="radio-option" key={value}>
                    <input
                    type="radio"
                    name="residenceType"
                    value={value}
                    checked={residenceType === value}
                    onChange={() => selectResidence(value)}
                    />
                    {label}
                </label>
                ))}
            </fieldset>

            {residenceType === "estate" && (
                <label className="conditional-field">
                Estate name
                <input
                    name="estateName"
                    value={lead.estateName}
                    onChange={updateLead("estateName")}
                />
                </label>
            )}

            {residenceType === "apartment" && (
                <label className="conditional-field">
                Apartment name
                <input
                    name="apartmentName"
                    value={lead.apartmentName}
                    onChange={updateLead("apartmentName")}
                />
                </label>
            )}

            {error && <p className="error-message" role="alert">{error}</p>}

            <button type="submit" disabled={submitting}>
                {submitting ? "Submitting…" : "Send application"}
            </button>
            </form>
        </section>
        <p className="privacy-note">Your details will only be used to follow up on your application.</p>
        </main>
    );
}

export default App;
