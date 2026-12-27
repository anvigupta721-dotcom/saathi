import React from 'react';
import { UserProfile, UserApplication, NavSection } from '../types';
import { storageService } from '../backend/services/storageService';

export function Dashboard({ user, applications, go }: { user: UserProfile; applications: UserApplication[]; go: (s: NavSection) => void }) {
  const docs = storageService.getVaultDocuments(user.id);
  const saved = storageService.getSavedSchemeIds(user.id);
  const isNew = !applications.length && !docs.length && !saved.length;
  const submitted = applications.filter((a) => a.submittedDate).length;
  const cards: [string, number, NavSection][] = [
    ['Applications', applications.length, 'applications'],
    ['Submitted', submitted, 'applications'],
    ['Documents saved', docs.length, 'documents'],
    ['Saved schemes', saved.length, 'schemes'],
  ];
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-sage-200 p-5">
        <h1 className="text-2xl font-bold">{isNew ? 'Namaste! Welcome to SAATHI 👋' : `Welcome back, ${user.fullName}!`}</h1>
        <p className="mt-1 text-sm">{isNew ? 'I can help you find schemes, check eligibility and prepare your application.' : 'Here is where your applications stand.'}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => go('schemes')} className="rounded-xl bg-forest-600 text-white px-4 py-2 text-sm">Explore schemes</button>
          <button onClick={() => go('chat')} className="rounded-xl border border-sage-200 px-4 py-2 text-sm">Talk to SAATHI</button>
          <button onClick={() => go('profile')} className="rounded-xl border border-sage-200 px-4 py-2 text-sm">Check my profile</button>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map(([label, n, to]) => (
          <button key={label} onClick={() => go(to)} className="rounded-2xl bg-white border border-sage-200 p-4 text-left">
            <div className="text-3xl font-bold">{n}</div>
            <div className="text-sm">{label}</div>
          </button>
        ))}
      </div>
      <p className="text-sm">Deadlines: no verified deadline information is shown yet. Please check the official portal.</p>
    </div>
  );
}
