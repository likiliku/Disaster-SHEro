import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DisasterCard } from "@/components/DisasterCard";
import { EarthquakeScene } from "@/components/EarthquakeScene";
import { FloodScene } from "@/components/FloodScene";
import { WildfireScene } from "@/components/WildfireScene";
import { Waves, Flame, Mountain, BookOpen, Shield } from "lucide-react";
import heroImage from "@/assets/hero-earth.jpg";

type Scene = "menu" | "earthquake" | "flood" | "wildfire";

const Index = () => {
  const [currentScene, setCurrentScene] = useState<Scene>("menu");

  if (currentScene === "earthquake") {
    return (
      <div className="w-full h-screen overflow-hidden">
        <EarthquakeScene onBack={() => setCurrentScene("menu")} />
      </div>
    );
  }

  if (currentScene === "flood") {
    return (
      <div className="w-full h-screen overflow-hidden">
        <FloodScene onBack={() => setCurrentScene("menu")} />
      </div>
    );
  }

  if (currentScene === "wildfire") {
    return (
      <div className="w-full h-screen overflow-hidden">
        <WildfireScene onBack={() => setCurrentScene("menu")} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/70 to-background" />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 border border-primary/30 backdrop-blur-sm">
            <Shield className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-primary">Interactive Learning Experience</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent animate-in fade-in slide-in-from-bottom-4 duration-1000">
            Disaster Ready
          </h1>
          
          <p className="text-xl md:text-2xl text-foreground/90 mb-8 max-w-3xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-5 duration-1000 delay-200">
            Experience natural disasters in immersive 3D environments. Learn life-saving safety procedures and understand the science behind nature's most powerful forces.
          </p>
          
          <div className="flex gap-4 justify-center animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
            <Button 
              size="lg" 
              className="text-lg px-8 py-6 bg-primary hover:bg-primary/90 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
              onClick={() => document.getElementById('scenarios')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <BookOpen className="mr-2 h-5 w-5" />
              Start Learning
            </Button>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-primary/50 rounded-full flex items-start justify-center p-2">
            <div className="w-1 h-3 bg-primary/70 rounded-full" />
          </div>
        </div>
      </section>

      {/* Scenarios Section */}
      <section id="scenarios" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
              Choose Your Scenario
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Explore interactive 3D simulations to understand how disasters occur and how to stay safe
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <DisasterCard
              title="Earthquake"
              description="Experience seismic activity and learn critical Drop, Cover, and Hold On procedures. Understand magnitude scales and building safety."
              icon={<Mountain className="h-8 w-8 text-destructive" />}
              color="destructive"
              onClick={() => setCurrentScene("earthquake")}
            />
            
            <DisasterCard
              title="Flood"
              description="Witness rising water levels and their devastating impact. Learn about flash floods, water depth dangers, and evacuation strategies."
              icon={<Waves className="h-8 w-8 text-primary" />}
              color="primary"
              onClick={() => setCurrentScene("flood")}
            />
            
            <DisasterCard
              title="Wildfire"
              description="See how fires spread through landscapes. Understand fire behavior, defensible space, and when to evacuate versus shelter."
              icon={<Flame className="h-8 w-8 text-secondary" />}
              color="secondary"
              onClick={() => setCurrentScene("wildfire")}
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 bg-card/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="inline-flex p-4 rounded-2xl bg-primary/10 mb-4">
                <BookOpen className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-foreground">Learn by Doing</h3>
              <p className="text-muted-foreground">
                Interactive 3D simulations make complex concepts easy to understand and remember
              </p>
            </div>
            
            <div className="text-center">
              <div className="inline-flex p-4 rounded-2xl bg-accent/10 mb-4">
                <Shield className="h-10 w-10 text-accent" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-foreground">Safety First</h3>
              <p className="text-muted-foreground">
                Evidence-based safety procedures from emergency management experts
              </p>
            </div>
            
            <div className="text-center">
              <div className="inline-flex p-4 rounded-2xl bg-secondary/10 mb-4">
                <Flame className="h-10 w-10 text-secondary" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-foreground">Real Science</h3>
              <p className="text-muted-foreground">
                Accurate simulations based on geological and meteorological data
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;