/**
 * A responsive grid component that displays multiple StatCard components in a grid layout.
 * Provides consistent responsive behavior (1 column on mobile, 2 on small screens, 4 on large screens).
 *
 * This component was created to eliminate code duplication of stat card grid patterns
 * found across multiple components in the application.
 *
 * Usage: Pass an array of StatCardProps objects to display multiple stat cards.
 */
import React from 'react';
import StatCard from './StatCard';
import type { StatCardProps } from './StatCard';

interface StatCardsGridProps {
  stats: StatCardProps[];
}

const StatCardsGrid: React.FC<StatCardsGridProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, idx) => (
        <StatCard
          key={idx}
          title={stat.title}
          value={stat.value}
          icon={stat.icon}
          iconBg={stat.iconBg}
          iconColor={stat.iconColor}
        />
      ))}
    </div>
  );
};

export default StatCardsGrid;