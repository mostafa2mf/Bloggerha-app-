import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface AuthRequiredProps {
  title?: string;
  description?: string;
}

const AuthRequired = ({
  title = "برای ادامه باید وارد شوید",
  description = "برای مشاهده این بخش لطفاً وارد حساب کاربری خود شوید.",
}: AuthRequiredProps) => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6 text-center space-y-4">
        <h1 className="text-xl font-bold text-foreground">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
        <Button asChild className="w-full">
          <Link to="/auth">ورود / ثبت‌نام</Link>
        </Button>
      </Card>
    </div>
  );
};

export default AuthRequired;
