'use client';

import { useState, useEffect } from 'react';

export type SidebarColor = 'green' | 'dark';

export const useSidebarColor = () => {
  const [sidebarColor, setSidebarColor] = useState<SidebarColor>('green');

  // Initialiser la couleur depuis localStorage
  useEffect(() => {
    const storedColor = localStorage.getItem('sidebarColor') as SidebarColor | null;
    if (storedColor && ['green', 'dark'].includes(storedColor)) {
      setSidebarColor(storedColor);
      applyColor(storedColor);
    } else {
      localStorage.setItem('sidebarColor', 'green');
      applyColor('green');
    }
  }, []);

  const applyColor = (color: SidebarColor) => {
    const html = document.documentElement;
    if (color === 'dark') {
      html.classList.add('sidebar-dark');
    } else {
      html.classList.remove('sidebar-dark');
    }
  };

  const updateSidebarColor = (newColor: SidebarColor) => {
    setSidebarColor(newColor);
    localStorage.setItem('sidebarColor', newColor);
    applyColor(newColor);
    // Dispatch un événement pour synchroniser
    window.dispatchEvent(new CustomEvent('sidebarcolorchange'));
  };

  const toggleSidebarColor = () => {
    const newColor = sidebarColor === 'green' ? 'dark' : 'green';
    updateSidebarColor(newColor);
  };

  return {
    sidebarColor,
    setSidebarColor: updateSidebarColor,
    toggleSidebarColor,
    isGreen: sidebarColor === 'green',
    isDark: sidebarColor === 'dark',
  };
};

