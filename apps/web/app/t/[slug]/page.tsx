import { TestClient } from "../../../components/test-client";

export default function TestPage({ params }: { params: { slug: string } }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <TestClient slug={params.slug} />
    </div>
  );
}
