'use client';

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useUserStore } from "@/stores/user";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Palette, Save, Search, Zap } from "lucide-react";

export default function Home() {
  const { isAuthenticated, fetchUser } = useUserStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      fetchUser();
    }
  }, [isAuthenticated, fetchUser]);

  const handleGetStarted = () => {
    if (isAuthenticated) {
      router.push('/customiser');
    } else {
      router.push('/signup');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Sneaker Studio
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Design your perfect pair of custom sneakers with our intuitive tool. 
            Mix colors, choose materials, and create unique designs that express your style.
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" onClick={handleGetStarted} className="text-lg px-8">
              {isAuthenticated ? 'Start Customizing' : 'Get Started'}
            </Button>
            {isAuthenticated && (
              <Button size="lg" variant="outline" onClick={() => router.push('/gallery')} className="text-lg px-8">
                View Gallery
              </Button>
            )}
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-20 mb-16">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="p-4 rounded-full bg-primary/10">
                  <Palette className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Customize Everything</h3>
                <p className="text-muted-foreground">
                  Choose from multiple colors for laces, sole, upper, and back. Add custom text and select materials.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="p-4 rounded-full bg-primary/10">
                  <Zap className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Live Preview</h3>
                <p className="text-muted-foreground">
                  See your design come to life in real-time with our interactive preview. Zoom and pan to explore every detail.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="p-4 rounded-full bg-primary/10">
                  <Save className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Save & Manage</h3>
                <p className="text-muted-foreground">
                  Save your favorite designs, organize them with tags, and easily find them later with search and filter.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <div className="mt-20 text-center">
          <h2 className="text-3xl font-bold mb-12">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                1
              </div>
              <h3 className="font-semibold">Sign Up</h3>
              <p className="text-sm text-muted-foreground">Create your free account</p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                2
              </div>
              <h3 className="font-semibold">Choose Product</h3>
              <p className="text-sm text-muted-foreground">Select a sneaker model</p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                3
              </div>
              <h3 className="font-semibold">Customize</h3>
              <p className="text-sm text-muted-foreground">Design your perfect pair</p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                4
              </div>
              <h3 className="font-semibold">Save</h3>
              <p className="text-sm text-muted-foreground">Save and share your design</p>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        {!isAuthenticated && (
          <div className="mt-20 text-center">
            <Card className="max-w-2xl mx-auto">
              <CardContent className="pt-6">
                <h2 className="text-2xl font-bold mb-4">Ready to Start Designing?</h2>
                <p className="text-muted-foreground mb-6">
                  Join Sneaker Studio today and start creating your custom sneaker designs.
                </p>
                <div className="flex gap-4 justify-center">
                  <Button size="lg" onClick={() => router.push('/signup')}>
                    Sign Up Free
                  </Button>
                  <Button size="lg" variant="outline" onClick={() => router.push('/login')}>
                    Login
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
