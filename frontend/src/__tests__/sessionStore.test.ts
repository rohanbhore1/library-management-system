import { describe, it, expect, beforeEach } from 'vitest';
import { act } from 'react';
import { useSessionStore } from '../store/sessionStore';

beforeEach(() => {
  // Reset store and localStorage between tests so they don't leak state
  localStorage.clear();
  useSessionStore.setState({ email: null });
});

describe('sessionStore', () => {
  it('starts with email=null', () => {
    expect(useSessionStore.getState().email).toBeNull();
  });

  it('setEmail updates state', () => {
    act(() => {
      useSessionStore.getState().setEmail('alice@example.com');
    });
    expect(useSessionStore.getState().email).toBe('alice@example.com');
  });

  it('clearEmail removes the email', () => {
    act(() => {
      useSessionStore.getState().setEmail('bob@example.com');
      useSessionStore.getState().clearEmail();
    });
    expect(useSessionStore.getState().email).toBeNull();
  });

  it('persists email to localStorage', () => {
    act(() => {
      useSessionStore.getState().setEmail('persisted@example.com');
    });

    const stored = localStorage.getItem('library-session');
    expect(stored).not.toBeNull();
    expect(stored).toContain('persisted@example.com');
  });
});
