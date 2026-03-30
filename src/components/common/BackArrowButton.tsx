
import { Button } from "@/components/ui/Button";
import GradientArrowLeft from "../ui/GradientArrowLeft";
import { useTranslation } from "react-i18next";

interface BackButtonProps {
  onClick: () => void;
}

export const BackArrowButton = ({ onClick }: BackButtonProps) => {
  const { t } = useTranslation('forms');
  
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className="group p-0 h-auto hover:bg-transparent"
    >
      <div className="flex items-center gap-1">
        <GradientArrowLeft className="h-6 w-6" />
        <span className="text-sm font-medium bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-purple-700 transition-colors">
          {t('label.back')}
        </span>
      </div>
    </Button>
  );
};