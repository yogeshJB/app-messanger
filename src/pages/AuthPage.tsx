import React, { useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import authBg from '../assets/auth-bg.png';

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [gender, setGender] = useState('male'); // Default
    const [error, setError] = useState('');
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            if (isLogin) {
                const { data } = await api.post('/auth/login', { email, password });
                login(data.token, data.user);
            } else {
                const { data } = await api.post('/auth/signup', { email, password, username, gender });
                login(data.token, data.user);
            }
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.error || 'Authentication failed');
        }
    };

    const toggleMode = () => {
        setIsLogin(!isLogin);
        setError('');
    };

    return (
        <div
            className="flex min-h-screen items-center justify-center bg-cover bg-center bg-no-repeat relative"
            style={{ backgroundImage: `url(${authBg})` }}
        >
            {/* Overlay for better text contrast if needed, though glassmorphism handles it well */}
            <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />

            <div className="relative w-full max-w-md z-10 px-4">
                <AnimatePresence mode='wait'>
                    <motion.div
                        key={isLogin ? 'login' : 'signup'}
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl text-white"
                    >
                        <h2 className="text-3xl font-bold mb-6 text-center text-white drop-shadow-sm">
                            {isLogin ? 'Welcome Back' : 'Join Messenger'}
                        </h2>

                        <p className="text-center text-blue-100 mb-8 text-sm">
                            {isLogin ? 'Enter your details to access your account' : 'Connect with friends and family today'}
                        </p>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="mb-4 p-3 bg-red-500/80 border border-red-500 text-white rounded-lg text-sm backdrop-blur-sm"
                            >
                                {error}
                            </motion.div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {!isLogin && (
                                <div>
                                    <label className="block text-sm font-medium text-blue-100 mb-1">Username</label>
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="w-full bg-white/20 border border-white/30 rounded-lg p-2.5 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/30 transition-all"
                                        placeholder="johndoe"
                                        required
                                    />
                                </div>
                            )}

                            {!isLogin && (
                                <div>
                                    <label className="block text-sm font-medium text-blue-100 mb-1">Gender</label>
                                    <div className="flex gap-4">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="male"
                                                checked={gender === 'male'}
                                                onChange={(e) => setGender(e.target.value)}
                                                className="accent-blue-400 w-4 h-4"
                                            />
                                            <span className="text-white text-sm">Male</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="female"
                                                checked={gender === 'female'}
                                                onChange={(e) => setGender(e.target.value)}
                                                className="accent-pink-400 w-4 h-4"
                                            />
                                            <span className="text-white text-sm">Female</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="other"
                                                checked={gender === 'other'}
                                                onChange={(e) => setGender(e.target.value)}
                                                className="accent-purple-400 w-4 h-4"
                                            />
                                            <span className="text-white text-sm">Other</span>
                                        </label>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-blue-100 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-white/20 border border-white/30 rounded-lg p-2.5 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/30 transition-all"
                                    placeholder="name@example.com"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-blue-100 mb-1">Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-white/20 border border-white/30 rounded-lg p-2.5 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/30 transition-all"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white py-3 px-4 rounded-xl shadow-lg font-medium transition-all mt-4"
                            >
                                {isLogin ? 'Sign In' : 'Create Account'}
                            </motion.button>
                        </form>

                        <div className="mt-6 text-center">
                            <button
                                onClick={toggleMode}
                                className="text-sm text-blue-200 hover:text-white hover:underline transition-colors"
                            >
                                {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
                            </button>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
