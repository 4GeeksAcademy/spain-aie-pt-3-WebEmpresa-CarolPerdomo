'use client';

import { ServiceCard } from "@/components/service-card";

type Service = {
  number: string;
  title: string;
  description: string;
  detail: string;
};

type ServiceCardListProps = {
  services: Service[];
};

/**
 * ServiceCardList Component
 * 
 * This component is lazy-loaded to improve First Contentful Paint (FCP).
 * It renders a grid of service cards that appear after initial page load.
 * 
 * Benefits:
 * - Defers rendering of non-critical content (services list is mid-page)
 * - Improves Core Web Vitals (LCP, FCP, CLS)
 * - User sees hero section and content faster
 */
export default function ServiceCardList({ services }: ServiceCardListProps) {
  return (
    <div className="mt-12 grid gap-px border border-line bg-line md:grid-cols-3">
      {services.map((service) => (
        <ServiceCard key={service.number} {...service} />
      ))}
    </div>
  );
}
