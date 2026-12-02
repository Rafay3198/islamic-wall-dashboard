import { BookMarked, CheckCircle2, Layers, ScrollText } from "lucide-react";
import type { ContentStats } from "../types/content";

interface StatsGridProps {
  stats: ContentStats;
}

export function StatsGrid({ stats }: StatsGridProps) {
  const cards = [
    {
      label: "Total DB Records",
      value: stats.total,
      icon: Layers
    },
    {
      label: "Quran Ayat",
      value: stats.ayat_count,
      icon: BookMarked
    },
    {
      label: "Sahih Ahadees",
      value: stats.hadees_count,
      icon: ScrollText
    },
    {
      label: "Published / Hidden",
      value: `${stats.active_count} / ${stats.inactive_count}`,
      icon: CheckCircle2
    }
  ];

  return (
    <section className="stats-grid">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="surface-card stat-card">
            <div>
              <p className="stat-label">{card.label}</p>
              <p className="stat-value">{card.value}</p>
            </div>
            <div className="stat-icon">
              <Icon size={20} />
            </div>
          </div>
        );
      })}
    </section>
  );
}
