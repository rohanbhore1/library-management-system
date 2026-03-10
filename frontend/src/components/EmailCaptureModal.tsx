import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSessionStore } from '../store/sessionStore';

const emailSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type EmailFormValues = z.infer<typeof emailSchema>;

interface EmailCaptureModalProps {
  onComplete: () => void;
  onDismiss: () => void;
}

export default function EmailCaptureModal({ onComplete, onDismiss }: EmailCaptureModalProps) {
  const setEmail = useSessionStore((s) => s.setEmail);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
  });

  const onSubmit = ({ email }: EmailFormValues) => {
    setEmail(email);
    onComplete();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onDismiss(); }}
    >
      <div
        className="w-full sm:max-w-md rounded-card p-6 animate-slideUp"
        style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <div className="mb-5">
          <h2 className="text-base font-semibold mb-1" style={{ color: 'var(--text)' }}>
            What's your email?
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            We use your email to track checkouts — no account required, no password.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <input
              type="email"
              autoFocus
              autoComplete="email"
              placeholder="you@example.com"
              {...register('email')}
              className="w-full px-3 py-2.5 text-sm rounded-input transition-all duration-150"
              style={{
                backgroundColor: 'var(--bg)',
                border: `1px solid ${errors.email ? 'var(--error)' : 'var(--border)'}`,
                color: 'var(--text)',
                outline: 'none',
              }}
              onFocus={(e) => {
                if (!errors.email) {
                  e.target.style.borderColor = '#6366f1';
                  e.target.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
                }
              }}
              onBlur={(e) => {
                if (!errors.email) {
                  e.target.style.borderColor = 'var(--border)';
                  e.target.style.boxShadow = 'none';
                }
              }}
            />
            {errors.email && (
              <p className="text-xs mt-1" style={{ color: 'var(--error)' }}>
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onDismiss}
              className="flex-1 py-2.5 rounded-input text-sm font-medium transition-colors duration-150"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-input text-sm font-medium text-white transition-all duration-150"
              style={{ backgroundColor: '#6366f1' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#4f46e5'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#6366f1'; }}
            >
              Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
