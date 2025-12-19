import { useEffect, useState, useRef } from 'react';
import GuestLayout from '@/Layouts/GuestLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import axios from 'axios';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const [emailError, setEmailError] = useState('');
    const [isCheckingEmail, setIsCheckingEmail] = useState(false);
    const emailCheckTimeout = useRef(null);

    useEffect(() => {
        return () => {
            reset('password', 'password_confirmation');
            if (emailCheckTimeout.current) {
                clearTimeout(emailCheckTimeout.current);
            }
        };
    }, []);

    // Check email availability when email changes
    useEffect(() => {
        if (emailCheckTimeout.current) {
            clearTimeout(emailCheckTimeout.current);
        }

        // Clear previous error when email changes
        setEmailError('');

        // Validate email format first
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!data.email || !emailRegex.test(data.email)) {
            return;
        }

        // Debounce email check
        emailCheckTimeout.current = setTimeout(async () => {
            setIsCheckingEmail(true);
            try {
                const response = await axios.post('/api/auth/check-email', {
                    email: data.email,
                });
                
                if (!response.data.available) {
                    setEmailError('This email is already registered.');
                } else {
                    setEmailError('');
                }
            } catch (error) {
                // If there's an error, don't block submission - let server handle it
                setEmailError('');
            } finally {
                setIsCheckingEmail(false);
            }
        }, 500);

        return () => {
            if (emailCheckTimeout.current) {
                clearTimeout(emailCheckTimeout.current);
            }
        };
    }, [data.email]);

    const submit = (e) => {
        e.preventDefault();

        // Validate password match before submission
        if (data.password !== data.password_confirmation) {
            return;
        }

        // Prevent submission if email is already taken
        if (emailError) {
            return;
        }

        // Prevent submission if there's an email error from server
        if (errors.email) {
            return;
        }

        post(route('register'));
    };

    return (
        <GuestLayout>
            <Head title="Register" />

            <form onSubmit={submit}>
                <div>
                    <InputLabel htmlFor="name" value="Name" />

                    <TextInput
                        id="name"
                        name="name"
                        value={data.name}
                        className="mt-1 block w-full"
                        autoComplete="name"
                        isFocused={true}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                    />

                    <InputError message={errors.name} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="email" value="Email" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />

                    <InputError message={errors.email || emailError} className="mt-2" />
                    {isCheckingEmail && (
                        <p className="mt-2 text-sm text-gray-500">Checking email availability...</p>
                    )}
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password" value="Password" />

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) => setData('password', e.target.value)}
                        required
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password_confirmation" value="Confirm Password" />

                    <TextInput
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        required
                    />

                    <InputError message={errors.password_confirmation} className="mt-2" />
                    {data.password && data.password_confirmation && data.password !== data.password_confirmation && (
                        <InputError message="Passwords do not match." className="mt-2" />
                    )}
                </div>

                <div className="flex items-center justify-end mt-4">
                    <Link
                        href={route('login')}
                        className="underline text-sm text-gray-600 hover:text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        Already registered?
                    </Link>

                    <PrimaryButton 
                        className="ms-4" 
                        disabled={processing || (data.password && data.password_confirmation && data.password !== data.password_confirmation) || !!emailError || isCheckingEmail}
                    >
                        Register
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
