import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const BackButton = () => {
  const navigate = useNavigate();

  return (
    <Button
      variant="outline"
      onClick={() => navigate(-1)}
      className="gap-2 border-primary/30 bg-card/50 backdrop-blur-xl text-primary hover:bg-primary/10 hover:border-primary/50"
    >
      <ArrowRight className="w-4 h-4" />
      بازگشت
    </Button>
  );
};

export default BackButton;
