import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { authApi } from '../api';
import { useToast } from '../context/ToastContext';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    try {
      const res = await authApi.forgotPassword(email);
      if (res.data.success) {
        setSubmitted(true);
        showToast(res.data.message, 'success');
      }
    } catch (error: any) {
      showToast('Failed to request reset.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-bold text-white">Reset Password</h2>
        <p className="text-slate-400 text-xs">We'll send password recovery instructions to your email.</p>
      </div>

      {submitted ? (
        <div className="p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-2xl text-center space-y-3 text-xs text-emerald-200">
          <p className="font-semibold">Check your inbox!</p>
          <p>We have dispatched a reset link to {email}.</p>
          <Link to="/reset-password?token=mock_reset_token" className="block text-sky-400 underline font-bold">
            Simulate Opening Reset Link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-300 uppercase">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                placeholder="name@blogify.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-lg flex items-center justify-center space-x-2"
          >
            <Send className="w-4 h-4" />
            <span>Send Reset Instructions</span>
          </button>
        </form>
      )}

      <div className="text-center pt-2">
        <Link to="/login" className="text-xs text-slate-400 hover:text-white inline-flex items-center space-x-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </div>
  );
};
