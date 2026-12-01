import React from 'react';
import { ACADEMY_LESSON_SUMMARIES } from '@/lib/curriculum-summaries';
import { AcademyCatalogClient } from '@/components/academy/AcademyCatalogClient';

export default function AcademyCatalogPage() {
  return <AcademyCatalogClient lessons={ACADEMY_LESSON_SUMMARIES} />;
}
