import { Progress } from "@heroui/progress";

interface OrderProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export function OrderProgressBar({
  currentStep,
  totalSteps,
}: OrderProgressBarProps) {
  return (
    <div className="mb-6">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="text-default-600">
          Langkah {currentStep} dari {totalSteps}
        </span>
      </div>
      <Progress
        value={(currentStep / totalSteps) * 100}
        color="primary"
        size="sm"
        className="mb-4"
      />
      <div className="text-default-500 flex justify-between text-xs">
        <span>Info Pemesan</span>
        <span>Lokasi</span>
        <span>Detail</span>
        <span>Bayar</span>
      </div>
    </div>
  );
}
