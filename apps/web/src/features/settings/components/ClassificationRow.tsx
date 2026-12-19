import { useRunClassification } from '../hooks/useRunClassification';
import {
  classificationErrorMessage,
  describeClassificationResult,
} from '../lib/classification-messages';

// Classification already runs after every sync; this row covers a failed batch or a new rule.
export function ClassificationRow() {
  const runClassification = useRunClassification();

  return (
    <div className="flex min-h-12 items-center justify-between gap-3 border-b border-divider py-1.5">
      <div className="min-w-0">
        <p className="text-sm font-semibold">Classificar compras</p>
        <ClassificationOutcome runClassification={runClassification} />
      </div>
      <button
        type="button"
        disabled={runClassification.isPending}
        onClick={() => runClassification.mutate()}
        className="min-h-touch shrink-0 text-[13px] font-semibold text-primary disabled:text-muted"
      >
        {runClassification.isPending ? 'Classificando…' : 'Classificar agora'}
      </button>
    </div>
  );
}

function ClassificationOutcome({
  runClassification,
}: {
  runClassification: ReturnType<typeof useRunClassification>;
}) {
  if (runClassification.isSuccess) {
    return (
      <p role="status" className="text-xs text-success">
        {describeClassificationResult(runClassification.data)}
      </p>
    );
  }
  if (runClassification.isError) {
    return (
      <p role="alert" className="text-xs text-danger">
        {classificationErrorMessage(runClassification.error)}
      </p>
    );
  }
  return <p className="text-xs text-muted">Regras aprendidas e Claude Haiku</p>;
}
