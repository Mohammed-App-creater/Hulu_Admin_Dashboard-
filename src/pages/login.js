import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useLogin } from '@/hooks/authHooks';
export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const mutateLogin = useLogin();
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            console.log('email and password here', email, password);
            await mutateLogin.mutateAsync({ email, password });
        }
        catch (err) {
            console.error(err);
            setError('Invalid email or password');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8", children: _jsxs("div", { className: "max-w-md w-full space-y-8", children: [_jsxs("div", { children: [_jsx("h2", { className: "mt-6 text-center text-3xl font-bold text-primary", children: "Hulu" }), _jsx("p", { className: "mt-2 text-center text-sm text-muted-foreground", children: "Sign in to your account" })] }), _jsxs("form", { className: "mt-8 space-y-6", onSubmit: handleSubmit, children: [_jsxs("div", { className: "space-y-4", children: [_jsx(Input, { type: "phone", value: email, onChange: (e) => setEmail(e.target.value), required: true, placeholder: "+251911....." }), _jsx(Input, { type: "password", value: password, onChange: (e) => setPassword(e.target.value), required: true, placeholder: "password" })] }), error && (_jsx("div", { className: "text-red-600 text-sm text-center", children: error })), _jsx(Button, { type: "submit", className: "w-full", disabled: loading, children: loading ? 'Signing in...' : 'Sign in' }), _jsx("div", { className: "text-center text-sm text-muted-foreground", children: "Demo credentials: +251911111122 / NewPassword123" })] })] }) }));
}
