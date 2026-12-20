import { useState } from "react";
import { api, errorMessage } from "../api";

export default function Account({ onSignedIn })
{
    const [registering, setRegistering] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event)
    {
        event.preventDefault();
        setPending(true);
        setError("");
        try
        {
            if (registering)
            {
                await api.post("/accounts/register", { name, email, password });
            }
            const response = await api.post("/accounts/login", { email, password });
            onSignedIn(response.data);
        }
        catch (failure)
        {
            setError(errorMessage(failure));
        }
        finally
        {
            setPending(false);
        }
    }

    return (
        <section className="account-panel card-vintage p-4 p-md-5 mx-auto">
            <h1 className="mb-4">{registering ? "Create account" : "Sign in"}</h1>
            <form onSubmit={handleSubmit}>
                <fieldset disabled={pending}>
                    {registering && (
                        <>
                            <label className="form-label" htmlFor="accountName">Full name</label>
                            <input className="form-control mb-3" id="accountName" value={name} required
                                onChange={event => setName(event.target.value)} autoComplete="name" />
                        </>
                    )}
                    <label className="form-label" htmlFor="accountEmail">Email</label>
                    <input className="form-control mb-3" id="accountEmail" type="email" value={email} required
                        onChange={event => setEmail(event.target.value)} autoComplete="email" />
                    <label className="form-label" htmlFor="accountPassword">Password</label>
                    <input className="form-control mb-3" id="accountPassword" type="password" value={password} required
                        onChange={event => setPassword(event.target.value)}
                        autoComplete={registering ? "new-password" : "current-password"} />
                    {error && <p role="alert">{error}</p>}
                    <button className="btn btn-vintage w-100" type="submit">
                        {pending ? "Please wait..." : registering ? "Create account" : "Sign in"}
                    </button>
                    <button className="btn btn-link mt-3 p-0" type="button" onClick={() =>
                    {
                        setRegistering(!registering);
                        setError("");
                    }}>
                        {registering ? "Already registered? Sign in" : "Create an account"}
                    </button>
                </fieldset>
            </form>
        </section>
    );
}
