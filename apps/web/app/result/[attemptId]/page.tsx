import { ResultClient } from "../../../components/result-client";


export default function ResultPage({ params }: { params: { attemptId: string } }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <ResultClient attemptId={params.attemptId} />
    </div>
  );
}
