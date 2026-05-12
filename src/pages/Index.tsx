import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, MapPin, Calendar, Users, Star, Compass, Smartphone, Wallet, ArrowRight, CheckCircle2, Circle, TrendingUp, Globe, Map as MapIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useSettings } from "@/contexts/SettingsContext";
import premiumMapImage from "@/assets/premium-map-transparent.png";

const destinations = [
  {
    name: "Santorini, Greece",
    image: "/destinations/santorini.png",
    rating: 4.9,
    priceUSD: 1200,
    tagKey: "index.tagPopular",
  },
  {
    name: "Kyoto, Japan",
    image: "/destinations/kyoto.png",
    rating: 4.8,
    priceUSD: 1800,
    tagKey: "index.tagCultural",
  },
  {
    name: "Amalfi Coast, Italy",
    image: "/destinations/amalfi.png",
    rating: 4.9,
    priceUSD: 2100,
    tagKey: "index.tagScenic",
  },
];

const features = [
  {
    icon: Compass,
    titleKey: "index.featureRoutesTitle",
    descriptionKey: "index.featureRoutesDesc",
  },
  {
    icon: Smartphone,
    titleKey: "index.featurePlanningTitle",
    descriptionKey: "index.featurePlanningDesc",
  },
  {
    icon: Wallet,
    titleKey: "index.featureBudgetTitle",
    descriptionKey: "index.featureBudgetDesc",
  },
];

const stats = [
  { labelKey: "index.statsDestinations", value: "150+", icon: Globe },
  { labelKey: "index.statsTripsPlanned", value: "10K+", icon: MapIcon },
  { labelKey: "index.statsHappyTravelers", value: "25K+", icon: Star },
  { labelKey: "index.statsCountries", value: "45+", icon: TrendingUp },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: "easeOut" as const },
  }),
};

const VISITED_KEY = "cheesecake_visited";

const Index = () => {
  const navigate = useNavigate();
  const { t, formatCurrency } = useSettings();
  const [heroDestination, setHeroDestination] = useState("");
  const [heroStartDate, setHeroStartDate] = useState<Date | undefined>(undefined);
  const [heroEndDate, setHeroEndDate] = useState<Date | undefined>(undefined);
  const [heroTravelers, setHeroTravelers] = useState("");
  const [visited, setVisited] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(VISITED_KEY) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(VISITED_KEY, JSON.stringify(visited));
  }, [visited]);

  const toggleVisited = (name: string) => {
    setVisited((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const handleHeroSearch = () => {
    const params = new URLSearchParams();
    if (heroDestination.trim()) params.set("destination", heroDestination.trim());
    if (heroTravelers.trim()) params.set("travelers", heroTravelers.trim());
    if (heroStartDate) params.set("start", heroStartDate.toISOString().slice(0, 10));
    if (heroEndDate) params.set("end", heroEndDate.toISOString().slice(0, 10));
    navigate(`/explore${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-sand-light to-background" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1920&h=800&fit=crop)`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-sand-light/80 via-sand-light/60 to-background" />

        <div className="container mx-auto px-6 relative z-10">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <motion.div initial="hidden" animate="visible">
              <motion.h1
                variants={fadeUp}
                custom={0}
                className="font-heading text-5xl md:text-6xl font-bold text-foreground leading-tight mb-4"
              >
                {t("index.heroTitle1")}
                <br />
                {t("index.heroTitle2")} <span className="text-teal">{t("index.heroTitle3")}</span>
              </motion.h1>
              <motion.p
                variants={fadeUp}
                custom={1}
                className="text-muted-foreground text-lg mb-8 max-w-lg"
              >
                {t("index.heroSubtitle")}
              </motion.p>
              <motion.div
                variants={fadeUp}
                custom={2}
                className="bg-card rounded-2xl shadow-lg border border-border p-2 flex flex-col md:flex-row gap-2 max-w-xl"
              >
                <div className="flex items-center gap-2 px-3 flex-1">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder={t("index.whereTo")}
                    value={heroDestination}
                    onChange={(e) => setHeroDestination(e.target.value)}
                    className="border-0 bg-transparent shadow-none focus-visible:ring-0 h-10"
                  />
                </div>
                <div className="flex items-center gap-2 px-3 flex-1 border-l border-border">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        className={cn(
                          "h-10 flex-1 text-left text-sm bg-transparent outline-none",
                          !(heroStartDate || heroEndDate) ? "text-muted-foreground" : "text-foreground"
                        )}
                      >
                        {heroStartDate
                          ? heroEndDate
                            ? `${format(heroStartDate, "MMM d")} – ${format(heroEndDate, "MMM d")}`
                            : format(heroStartDate, "MMM d, yyyy")
                          : t("index.when")}
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarPicker
                        mode="range"
                        selected={{ from: heroStartDate, to: heroEndDate }}
                        onSelect={(range) => {
                          setHeroStartDate(range?.from);
                          setHeroEndDate(range?.to);
                        }}
                        numberOfMonths={2}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="flex items-center gap-2 px-3 flex-1 border-l border-border">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder={t("explore.travelers")}
                    value={heroTravelers}
                    onChange={(e) => setHeroTravelers(e.target.value)}
                    className="border-0 bg-transparent shadow-none focus-visible:ring-0 h-10"
                  />
                </div>
                <Button
                  onClick={handleHeroSearch}
                  className="bg-secondary text-secondary-foreground rounded-xl px-6 h-10 whitespace-nowrap"
                >
                  <Search className="w-4 h-4 mr-2" />
                  {t("index.search")}
                </Button>
              </motion.div>
            </motion.div>

            {/* Vintage Map */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="hidden md:flex justify-center"
            >
              <div className="relative">
                <img
                  src={premiumMapImage}
                  alt={t("index.vintageMapAlt")}
                  width={800}
                  height={800}
                  className="w-full max-w-xl lg:max-w-2xl bg-transparent drop-shadow-2xl hover:scale-[1.01] transition-all duration-500"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Destinations with Visit Toggle */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-12"
          >
            <motion.p variants={fadeUp} custom={0} className="text-sm font-medium text-teal mb-2 uppercase tracking-wider">
              {t("index.exploreHandcrafted")}
            </motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="font-heading text-3xl md:text-4xl font-bold text-foreground">
              {t("index.popularDestinations")}
            </motion.h2>
            {visited.length > 0 && (
              <motion.p variants={fadeUp} custom={2} className="text-sm text-muted-foreground mt-2">
                {t("index.visitedProgress")} {visited.length} {t("index.of")} {destinations.length} {t("index.destinations")} 🎉
              </motion.p>
            )}
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {destinations.map((dest, i) => {
              const isVisited = visited.includes(dest.name);
              return (
                <motion.div
                  key={dest.name}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  custom={i}
                  variants={fadeUp}
                  className="group cursor-pointer"
                >
                  <div className="relative rounded-2xl overflow-hidden mb-4 aspect-[4/3]">
                    <img
                      src={dest.image}
                      alt={dest.name}
                      loading="lazy"
                      width={600}
                      height={400}
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${isVisited ? "brightness-90" : ""}`}
                    />
                    <div className="absolute top-3 left-3 bg-card/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium text-foreground">
                      {t(dest.tagKey)}
                    </div>
                    {isVisited && (
                      <div className="absolute top-3 right-3 bg-teal/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium text-primary-foreground flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> {t("index.visited")}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-heading font-semibold text-foreground">{dest.name}</h3>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm text-muted-foreground">{dest.rating}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-heading font-bold text-foreground">{formatCurrency(dest.priceUSD)}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleVisited(dest.name);
                        }}
                        className={`p-1.5 rounded-full transition-colors ${isVisited ? "text-teal hover:text-teal/70" : "text-muted-foreground hover:text-foreground"}`}
                        title={isVisited ? t("index.unmarkVisited") : t("index.markVisited")}
                      >
                        {isVisited ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Data Visualization */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <motion.p variants={fadeUp} custom={0} className="text-sm font-medium text-teal mb-2 uppercase tracking-wider">
              {t("index.travelInsights")}
            </motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="font-heading text-3xl md:text-4xl font-bold text-foreground">
              {t("index.travelAtGlance")}
            </motion.h2>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
          >
            {stats.map((stat, i) => (
              <motion.div
                key={stat.labelKey}
                variants={fadeUp}
                custom={i}
                className="bg-card rounded-2xl border border-border p-6 text-center"
              >
                <stat.icon className="w-6 h-6 text-teal mx-auto mb-3" />
                <p className="font-heading text-2xl md:text-3xl font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{t(stat.labelKey)}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-card rounded-2xl border border-border p-6 text-center"
          >
            <h3 className="font-heading font-semibold text-foreground mb-2">{t("index.liveInsightsTitle")}</h3>
            <p className="text-sm text-muted-foreground">
              {t("index.liveInsightsDesc")}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Hyper-Local Routes */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <motion.div variants={fadeUp} custom={0} className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-6">
                <Compass className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">{t("index.hyperLocalRoutes")}</span>
              </motion.div>
              <motion.h2 variants={fadeUp} custom={1} className="font-heading text-3xl font-bold text-foreground mb-4">
                {t("index.discoverHiddenGems")}
              </motion.h2>
              <motion.p variants={fadeUp} custom={2} className="text-muted-foreground mb-8 leading-relaxed">
                {t("index.routesDescription")}
              </motion.p>
              <motion.div variants={fadeUp} custom={3} className="flex gap-3">
                <Button onClick={() => navigate("/explore")} className="bg-primary text-primary-foreground rounded-full px-6">
                  {t("index.exploreRoutes")}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate("/about")}
                  className="rounded-full px-6 border-primary/30 bg-primary/10 text-foreground hover:bg-primary/20 hover:text-foreground"
                >
                  {t("index.learnMore")}
                </Button>
              </motion.div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative"
            >
              <div className="rounded-2xl overflow-hidden shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&h=500&fit=crop"
                  alt={t("index.coastalRouteAlt")}
                  loading="lazy"
                  width={700}
                  height={500}
                  className="w-full h-80 object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -left-4 bg-card rounded-xl shadow-lg border border-border p-4 max-w-[200px]">
                <p className="text-xs text-muted-foreground mb-1">{t("index.nextStop")}</p>
                <p className="font-heading font-semibold text-sm text-foreground">{t("index.hiddenBeachCove")}</p>
                <p className="text-xs text-teal mt-1">{t("index.distanceSample")}</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <motion.h2 variants={fadeUp} custom={0} className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-3">
              {t("index.effortlessTitle")}
            </motion.h2>
            <motion.p variants={fadeUp} custom={1} className="text-muted-foreground max-w-lg mx-auto">
              {t("index.effortlessSubtitle")}
            </motion.p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={feature.titleKey}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
                className="bg-card rounded-2xl p-8 border border-border hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 bg-teal/10 rounded-xl flex items-center justify-center mb-5">
                  <feature.icon className="w-6 h-6 text-teal" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-foreground mb-2">{t(feature.titleKey)}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{t(feature.descriptionKey)}</p>
              </motion.div>
            ))}
          </div>

          {/* App preview card */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-16 bg-card rounded-2xl border border-border p-8 md:p-12"
          >
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <motion.h3 variants={fadeUp} custom={0} className="font-heading text-2xl font-bold text-foreground mb-3">
                  {t("index.kyotoDiscovery")}
                </motion.h3>
                <motion.div variants={fadeUp} custom={1} className="space-y-3">
                  {[
                    { label: t("index.sample1Label"), time: "9:00 AM", type: t("index.sampleTypeTemple") },
                    { label: t("index.sample2Label"), time: "12:00 PM", type: t("index.sampleTypeFood") },
                    { label: t("index.sample3Label"), time: "3:00 PM", type: t("index.sampleTypeNature") },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-4 p-3 rounded-xl bg-muted/50">
                      <span className="text-xs font-medium text-teal bg-teal/10 px-2 py-1 rounded">{item.time}</span>
                      <div>
                        <p className="font-medium text-sm text-foreground">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.type}</p>
                      </div>
                    </div>
                  ))}
                </motion.div>
              </div>
              <div className="flex justify-center">
                <div className="w-64 h-80 bg-primary rounded-3xl p-6 text-primary-foreground flex flex-col justify-between">
                  <div>
                    <p className="text-sm opacity-70">{t("index.budgetTracker")}</p>
                    <p className="text-3xl font-heading font-bold mt-2">{formatCurrency(1240)}</p>
                    <p className="text-sm opacity-70 mt-1">{t("index.of")} {formatCurrency(2000)} {t("dashboard.budget").toLowerCase()}</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="opacity-70">{t("report.hotels")}</span>
                      <span>{formatCurrency(580)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="opacity-70">{t("index.food")}</span>
                      <span>{formatCurrency(340)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="opacity-70">{t("report.activities")}</span>
                      <span>{formatCurrency(320)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="bg-primary rounded-3xl py-16 px-8 text-center"
          >
            <motion.h2 variants={fadeUp} custom={0} className="font-heading text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              {t("index.readyTitle")}
            </motion.h2>
            <motion.p variants={fadeUp} custom={1} className="text-primary-foreground/70 max-w-md mx-auto mb-8">
              {t("index.readySubtitle")}
            </motion.p>
            <motion.div variants={fadeUp} custom={2} className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={() => navigate("/explore")} className="bg-teal text-secondary-foreground rounded-full px-8 h-12 text-base">
                {t("index.getStartedFree")}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("/about")}
                className="rounded-full px-8 h-12 text-base border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
              >
                {t("index.learnMore")}
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
