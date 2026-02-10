import { notFound } from "next/navigation";
import StudentLibrary from "../../components/StudentLibrary";
import { getSubjectBySlug } from "../../lib/track-subjects";

export default function BankingSubjectPage({
  params,
}: {
  params: { subject: string };
}) {
  const subject = getSubjectBySlug("Banking", params.subject);
  if (!subject) {
    notFound();
  }

  return <StudentLibrary track="Banking" focusSubject={subject.title} />;
}
