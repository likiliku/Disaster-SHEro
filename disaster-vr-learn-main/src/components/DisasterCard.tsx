import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

interface DisasterCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: "destructive" | "primary" | "secondary";
  onClick: () => void;
}

const colorClasses = {
  destructive: {
    border: "hover:border-destructive",
    bg: "bg-destructive/10",
    gradient: "from-destructive/0 to-destructive/5"
  },
  primary: {
    border: "hover:border-primary",
    bg: "bg-primary/10",
    gradient: "from-primary/0 to-primary/5"
  },
  secondary: {
    border: "hover:border-secondary",
    bg: "bg-secondary/10",
    gradient: "from-secondary/0 to-secondary/5"
  }
};

export const DisasterCard = ({ title, description, icon, color, onClick }: DisasterCardProps) => {
  const colors = colorClasses[color];
  
  return (
    <Card 
      className={`group relative overflow-hidden border-2 ${colors.border} transition-all duration-500 cursor-pointer bg-card/50 backdrop-blur-sm`}
      onClick={onClick}
    >
      <div className="p-8">
        <div className={`mb-4 inline-flex p-4 rounded-2xl ${colors.bg}`}>
          {icon}
        </div>
        <h3 className="text-2xl font-bold mb-3 text-foreground">{title}</h3>
        <p className="text-muted-foreground mb-6 leading-relaxed">{description}</p>
        <Button 
          variant="ghost" 
          className="group-hover:translate-x-2 transition-transform duration-300"
        >
          Explore <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
    </Card>
  );
};