import { notFound } from "next/navigation";
import StudentLibrary from "../../components/StudentLibrary";
import { getSubjectBySlug } from "../../lib/track-subjects";

export default function SscSubjectPage({
  params,
}: {
  params: { subject: string };
}) {
  const subject = getSubjectBySlug("SSC", params.subject);
  if (!subject) {
    notFound();
  }

  return <StudentLibrary track="SSC" focusSubject={subject.title} />;
}
