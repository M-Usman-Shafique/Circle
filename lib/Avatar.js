// lib/Avatar.js

const colorMapping = {
  A: 'bg-yellow-300',
  B: 'bg-green-500',
  C: 'bg-red-500',
  D: 'bg-yellow-500',
  E: 'bg-purple-500',
  F: 'bg-orange-500',
  G: 'bg-pink-500',
  H: 'bg-teal-500',
  I: 'bg-indigo-500',
  J: 'bg-gray-500',
  K: 'bg-blue-600',
  L: 'bg-green-600',
  M: 'bg-red-600',
  N: 'bg-yellow-600',
  O: 'bg-purple-600',
  P: 'bg-orange-600',
  Q: 'bg-pink-600',
  R: 'bg-teal-600',
  S: 'bg-indigo-600',
  T: 'bg-gray-600',
  U: 'bg-blue-400',
  V: 'bg-green-700',
  W: 'bg-red-700',
  X: 'bg-blue-500',
  Y: 'bg-purple-700',
  Z: 'bg-orange-700',
};

export function getAvatarBgColor(username) {
  if (!username) return 'bg-slate-200';
  const firstLetter = username.charAt(0).toUpperCase();
  return colorMapping[firstLetter] || 'bg-slate-200';
}
