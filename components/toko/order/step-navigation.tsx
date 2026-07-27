import { Button } from "@heroui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface StepNavigationProps {
  currentStep: number;
  totalSteps: number;
  onPrevStep: () => void;
  onNextStep: () => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function StepNavigation({
  currentStep,
  totalSteps,
  onPrevStep,
  onNextStep,
  onSubmit,
  isSubmitting = false,
}: Readonly<StepNavigationProps>) {
  return (
    <div className="mt-8 flex gap-3">
      {currentStep > 1 && (
        <Button
          size="lg"
          variant="bordered"
          className="flex-1"
          onPress={onPrevStep}
          isDisabled={isSubmitting}
          startContent={<ChevronLeft className="h-4 w-4" />}
        >
          Kembali
        </Button>
      )}

      {currentStep < totalSteps ? (
        <Button
          size="lg"
          color="primary"
          className="flex-1"
          onPress={onNextStep}
          isDisabled={isSubmitting}
          endContent={<ChevronRight className="h-4 w-4" />}
        >
          Lanjut
        </Button>
      ) : (
        <Button
          size="lg"
          color="primary"
          className="flex-1 shadow-lg"
          onPress={onSubmit}
          isLoading={isSubmitting}
          isDisabled={isSubmitting}
        >
          {isSubmitting ? "Menyimpan..." : "Kirim Pesanan"}
        </Button>
      )}
    </div>
  );
}
