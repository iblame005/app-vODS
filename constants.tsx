
import React from 'react';
import { LayoutDashboard, Dumbbell, Utensils, Droplets, Settings, Camera, Bike } from 'lucide-react';
import { AppSection } from './types';

export const NAV_ITEMS = [
  { id: AppSection.DASHBOARD, label: 'Painel', actionLabel: 'Início', icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: AppSection.WORKOUTS, label: 'Treinos', actionLabel: '+ Treino', icon: <Dumbbell className="w-5 h-5" /> },
  { id: AppSection.CARDIO, label: 'Cardio', actionLabel: '+ Cardio', icon: <Bike className="w-5 h-5" /> },
  { id: AppSection.DIET, label: 'Dieta', actionLabel: '+ Refeição', icon: <Utensils className="w-5 h-5" /> },
  { id: AppSection.WATER, label: 'Água', actionLabel: '+ Água', icon: <Droplets className="w-5 h-5" /> },
  { id: AppSection.GALLERY, label: 'Lente', actionLabel: '+ Lente', icon: <Camera className="w-5 h-5" /> },
  { id: AppSection.PROFILE, label: 'Ajustes', actionLabel: 'Ajustes', icon: <Settings className="w-5 h-5" /> },
];

export const calculateOneRM = (weight: number, reps: number): number => {
  if (reps === 1) return weight;
  return weight * (1 + (reps / 30));
};

export const PRESET_COLORS = [
  '#7B2FF7', // Purple
  '#3B82F6', // Blue
  '#0EA5E9', // Sky
  '#06B6D4', // Cyan
  '#10B981', // Green
  '#84CC16', // Lime
  '#F59E0B', // Amber
  '#F97316', // Orange
  '#EF4444', // Red
  '#F43F5E', // Rose
  '#EC4899', // Pink
  '#D946EF', // Fuchsia
  '#A855F7', // Violet
  '#FFFFFF', // White
];
