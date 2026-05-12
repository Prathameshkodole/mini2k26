import { motion } from "framer-motion";
import { Compass, Users, Sparkles, Globe, Heart, Shield } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: "easeOut" as const },
  }),
};

const values = [
  { icon: Sparkles, title: "AI-First Planning", description: "We harness the latest AI to craft personalized itineraries, hotel picks, and restaurant recommendations tailored to your style." },
  { icon: Globe, title: "Global Coverage", description: "From bustling cities to hidden villages, CheeseCake covers destinations worldwide with hyper-local insights." },
  { icon: Heart, title: "Traveler-Centric", description: "Every feature is designed around real traveler needs — budgets, preferences, and spontaneous discoveries." },
  { icon: Shield, title: "Trusted & Secure", description: "Your data stays safe. We never share personal information, and all trips are private by default." },
];

const team = [
  { name: "AI Travel Engine", role: "Powered by advanced language models that analyze millions of reviews and local guides." },
  { name: "Smart Budgeting", role: "Real-time cost estimates and spending breakdowns so you never overspend." },
  { name: "Curated Links", role: "Every suggestion includes direct links to Google Maps and official websites for easy booking." },
];

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-16">
        <div className="container mx-auto px-6 max-w-4xl text-center">
          <motion.div initial="hidden" animate="visible">
            <motion.div variants={fadeUp} custom={0} className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-6">
              <Compass className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">About CheeseCake</span>
            </motion.div>
            <motion.h1 variants={fadeUp} custom={1} className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
              Travel Smarter, <span className="text-teal">Not Harder</span>
            </motion.h1>
            <motion.p variants={fadeUp} custom={2} className="text-muted-foreground text-lg max-w-2xl mx-auto">
              CheeseCake is an AI-powered travel planner that creates personalized itineraries, finds the best hotels and restaurants, and helps you explore any destination with confidence.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <motion.h2 variants={fadeUp} custom={0} className="font-heading text-3xl font-bold text-foreground mb-4">
                Our Mission
              </motion.h2>
              <motion.p variants={fadeUp} custom={1} className="text-muted-foreground leading-relaxed mb-4">
                We believe trip planning should be exciting, not exhausting. CheeseCake uses cutting-edge AI to turn your travel dreams into detailed, actionable plans — complete with real links to maps and booking pages.
              </motion.p>
              <motion.p variants={fadeUp} custom={2} className="text-muted-foreground leading-relaxed">
                Whether you're a solo adventurer, a couple on a romantic getaway, or a family planning a vacation, CheeseCake adapts to your needs and budget.
              </motion.p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="rounded-2xl overflow-hidden shadow-xl"
            >
              <img
                src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&h=400&fit=crop"
                alt="Travel planning"
                className="w-full h-72 object-cover"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-12">
            <motion.h2 variants={fadeUp} custom={0} className="font-heading text-3xl font-bold text-foreground mb-3">
              What Makes Us Different
            </motion.h2>
            <motion.p variants={fadeUp} custom={1} className="text-muted-foreground">
              Built for modern travelers who value time and quality experiences.
            </motion.p>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-6">
            {values.map((v, i) => (
              <motion.div
                key={v.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
                className="bg-card rounded-2xl p-6 border border-border hover:shadow-lg transition-shadow"
              >
                <div className="w-10 h-10 bg-teal/10 rounded-xl flex items-center justify-center mb-4">
                  <v.icon className="w-5 h-5 text-teal" />
                </div>
                <h3 className="font-heading font-semibold text-foreground mb-2">{v.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{v.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-12">
            <motion.h2 variants={fadeUp} custom={0} className="font-heading text-3xl font-bold text-foreground mb-3">
              How It Works
            </motion.h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "1", title: "Enter Your Destination", desc: "Tell us where you want to go, your budget, and preferences." },
              { step: "2", title: "AI Generates Your Plan", desc: "Our AI creates a detailed itinerary with hotels, restaurants, and activities." },
              { step: "3", title: "Explore & Book", desc: "Follow direct links to Google Maps and official pages to finalize your trip." },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
                className="text-center"
              >
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="font-heading font-bold text-primary-foreground">{item.step}</span>
                </div>
                <h3 className="font-heading font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-20">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-12">
            <motion.h2 variants={fadeUp} custom={0} className="font-heading text-3xl font-bold text-foreground mb-3">
              Key Features
            </motion.h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {team.map((t, i) => (
              <motion.div
                key={t.name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
                className="bg-card rounded-2xl p-6 border border-border text-center"
              >
                <div className="w-14 h-14 bg-teal/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-teal" />
                </div>
                <h3 className="font-heading font-semibold text-foreground mb-1">{t.name}</h3>
                <p className="text-muted-foreground text-sm">{t.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
