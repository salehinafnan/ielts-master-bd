import React, { Suspense } from 'react';
import Link from 'next/link';
import { getAcademyLessonWithNext } from '@/lib/curriculum-data';
import { AcademyLessonClient } from '@/components/academy/AcademyLessonClient';
import { buttonVariants } from '@/components/ui/button-variants';

async function AcademyLessonSprintServer({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const { lesson, nextLesson } = getAcademyLessonWithNext(lessonId);

  if (!lesson) {
    return (
      <div className="py-16 text-center space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Lesson Not Found
        </h2>
        <Link href="/academy" className={buttonVariants({ variant: 'default', size: 'sm' })}>
          Back to Academy
        </Link>
      </div>
    );
  }

  return <AcademyLessonClient lesson={lesson} nextLesson={nextLesson} />;
}

export default function AcademyLessonSprintPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-xs font-mono text-muted-foreground">
          Loading lesson...
        </div>
      }
    >
      <AcademyLessonSprintServer params={params} />
    </Suspense>
  );
}
