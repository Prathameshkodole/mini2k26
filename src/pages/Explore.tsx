import { useState, useMemo, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { MapPin, Calendar as CalendarIcon, Users, DollarSign, Hotel, Utensils, Route, Loader2, Star, Clock, ArrowRight, ExternalLink, Map } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import Navbar from "@/components/Navbar";
import TravelMap, { type MapPin as TravelMapPin } from "@/components/TravelMap";
import TravelChatbot from "@/components/TravelChatbot";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/contexts/SettingsContext";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";

interface Activity {
  time: string;
  name: string;
  description: string;
  type: string;
  duration: string;
  estimatedCost: number;
  lat?: number;
  lng?: number;
  googleMapsUrl?: string;
  websiteUrl?: string | null;
}

interface Day {
  day: number;
  theme: string;
  activities: Activity[];
}

interface Itinerary {
  title: string;
  summary: string;
  days: Day[];
  estimatedTotalCost: number;
}

interface HotelRec {
  name: string;
  description: string;
  pricePerNight: number;
  rating: number;
  amenities: string[];
  neighborhood: string;
  style: string;
  lat?: number;
  lng?: number;
  googleMapsUrl?: string;
  websiteUrl?: string | null;
}

interface RestaurantRec {
  name: string;
  cuisine: string;
  description: string;
  priceRange: string;
  rating: number;
  mustTry: string;
  neighborhood: string;
  mealType: string;
  lat?: number;
  lng?: number;
  googleMapsUrl?: string;
  websiteUrl?: string | null;
}

const Explore = () => {
  const { user } = useAuth();
  const { currency, currencies, formatCurrency, convertToUSD, t } = useSettings();
  const [searchParams] = useSearchParams();
  const prefilledTab = searchParams.get("tab");
  const autoFetchedRef = useRef(false);
  const [destination, setDestination] = useState(() => searchParams.get("destination") || "");
  const parseISODate = (v: string | null) => {
    if (!v) return undefined;
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? undefined : d;
  };
  const [startDate, setStartDate] = useState<Date | undefined>(() => parseISODate(searchParams.get("start")));
  const [endDate, setEndDate] = useState<Date | undefined>(() => parseISODate(searchParams.get("end")));
  const days = useMemo(() => {
    if (startDate && endDate) {
      const diff = differenceInDays(endDate, startDate) + 1;
      return diff > 0 ? diff : 1;
    }
    return 3;
  }, [startDate, endDate]);
  const [travelers, setTravelers] = useState(() => searchParams.get("travelers") || "2");
  const [budget, setBudget] = useState(() => searchParams.get("budget") || "2000");
  const [preferences, setPreferences] = useState("");
  const [activeTab, setActiveTab] = useState(() => {
    if (prefilledTab === "hotels" || prefilledTab === "restaurants" || prefilledTab === "itinerary") return prefilledTab;
    return "itinerary";
  });
  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [hotels, setHotels] = useState<HotelRec[]>([]);
  const [restaurants, setRestaurants] = useState<RestaurantRec[]>([]);
  const [saving, setSaving] = useState(false);
  const parsedTravelers = Math.max(1, parseInt(travelers || "1", 10) || 1);
  const parsedBudgetInSelectedCurrency = Math.max(100, parseInt(budget || "100", 10) || 100);

  const mapPins = useMemo<TravelMapPin[]>(() => {
    const pins: TravelMapPin[] = [];
    if (itinerary) {
      itinerary.days.forEach((day) => {
        day.activities.forEach((act) => {
          if (act.lat && act.lng) pins.push({ lat: act.lat, lng: act.lng, name: act.name, type: "activity", description: act.description });
        });
      });
    }
    hotels.forEach((h) => {
      if (h.lat && h.lng) pins.push({ lat: h.lat, lng: h.lng, name: h.name, type: "hotel", description: h.neighborhood });
    });
    restaurants.forEach((r) => {
      if (r.lat && r.lng) pins.push({ lat: r.lat, lng: r.lng, name: r.name, type: "restaurant", description: r.cuisine });
    });
    return pins;
  }, [itinerary, hotels, restaurants]);

  const fetchSuggestions = async (type: string) => {
    if (!destination.trim()) {
      toast.error(t("explore.enterDestination"));
      return;
    }
    setLoading(true);
    try {
      const budgetInUSD = convertToUSD(parsedBudgetInSelectedCurrency);
      const { data, error } = await supabase.functions.invoke("travel-ai", {
        body: { type, destination, days, travelers: parsedTravelers, budget: Math.round(budgetInUSD), preferences },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      if (type === "itinerary") setItinerary(data);
      else if (type === "hotels") setHotels(data.hotels || []);
      else if (type === "restaurants") setRestaurants(data.restaurants || []);

      toast.success(t(`explore.generated.${type}`));
    } catch (e: any) {
      toast.error(e.message || t("explore.failedGenerate"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoFetchedRef.current) return;
    if (!destination.trim()) return;
    if (activeTab !== "hotels" && activeTab !== "restaurants") return;
    autoFetchedRef.current = true;
    void fetchSuggestions(activeTab);
  }, [destination, activeTab]);

  const saveTrip = async () => {
    if (!user || !itinerary) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("trips").insert({
        user_id: user.id,
        destination,
        travelers: parsedTravelers,
        budget: Math.round(convertToUSD(parsedBudgetInSelectedCurrency)),
        itinerary: itinerary as any,
        hotels: hotels.length ? hotels as any : null,
        restaurants: restaurants.length ? restaurants as any : null,
      });
      if (error) throw error;
      toast.success(t("explore.tripSaved"));
    } catch (e: any) {
      toast.error(e.message || t("explore.failedSaveTrip"));
    } finally {
      setSaving(false);
    }
  };

  const typeColors: Record<string, string> = {
    Sightseeing: "bg-blue-500/10 text-blue-600",
    Dining: "bg-orange-500/10 text-orange-600",
    Adventure: "bg-red-500/10 text-red-600",
    Culture: "bg-purple-500/10 text-purple-600",
    Shopping: "bg-pink-500/10 text-pink-600",
    Beach: "bg-cyan-500/10 text-cyan-600",
    Nature: "bg-green-500/10 text-green-600",
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-2">
              {t("explore.title")} <span className="text-teal">AI</span>
            </h1>
            <p className="text-muted-foreground">{t("explore.subtitle")}</p>
          </motion.div>

          {/* Search form */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl border border-border p-4 sm:p-6 mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="lg:col-span-2 space-y-2">
                <Label className="text-sm font-medium">{t("explore.destination")}</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={destination} onChange={e => setDestination(e.target.value)} placeholder={t("explore.destinationPlaceholder")} className="pl-10" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">{t("explore.startDate")}</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !startDate && "text-muted-foreground")}>
                      <CalendarIcon className="w-4 h-4 mr-2 shrink-0" />
                      {startDate ? format(startDate, "MMM d, yyyy") : t("explore.startDatePlaceholder")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={(d) => {
                        setStartDate(d);
                        if (d && endDate && d > endDate) setEndDate(undefined);
                      }}
                      disabled={(date) => date < new Date()}
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">{t("explore.endDate")}</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !endDate && "text-muted-foreground")}>
                      <CalendarIcon className="w-4 h-4 mr-2 shrink-0" />
                      {endDate ? format(endDate, "MMM d, yyyy") : t("explore.endDatePlaceholder")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      disabled={(date) => date < (startDate || new Date())}
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
                {startDate && endDate && (
                  <p className="text-xs text-muted-foreground">{days} {days > 1 ? t("dashboard.days") : t("budget.day")}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">{t("explore.travelers")}</Label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="number" min="1" max="20" value={travelers} onChange={e => setTravelers(e.target.value)} className="pl-10" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Budget ({currencies[currency]} {currency})</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="number" min="100" value={budget} onChange={e => setBudget(e.target.value)} className="pl-10" />
                </div>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <Label className="text-sm font-medium">{t("explore.preferencesOptional")}</Label>
              <Input value={preferences} onChange={e => setPreferences(e.target.value)} placeholder={t("explore.preferencesPlaceholder")} />
            </div>
          </motion.div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="bg-muted/50 rounded-xl p-1 w-full sm:w-auto flex">
              <TabsTrigger value="itinerary" className="rounded-lg gap-1 sm:gap-2 flex-1 sm:flex-initial text-xs sm:text-sm">
                <Route className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> {t("explore.itinerary")}
              </TabsTrigger>
              <TabsTrigger value="hotels" className="rounded-lg gap-1 sm:gap-2 flex-1 sm:flex-initial text-xs sm:text-sm">
                <Hotel className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> {t("report.hotels")}
              </TabsTrigger>
              <TabsTrigger value="restaurants" className="rounded-lg gap-1 sm:gap-2 flex-1 sm:flex-initial text-xs sm:text-sm">
                <Utensils className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> {t("report.restaurants")}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="itinerary" className="space-y-6">
              <Button onClick={() => fetchSuggestions("itinerary")} disabled={loading} className="bg-primary text-primary-foreground rounded-full px-8">
                {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("explore.generating")}</> : <>{t("explore.generateItinerary")} <ArrowRight className="w-4 h-4 ml-2" /></>}
              </Button>
              {itinerary && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">{itinerary.title}</h2>
                      <p className="text-muted-foreground text-sm">{itinerary.summary}</p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-sm text-muted-foreground">{t("explore.estimatedTotal")}</p>
                      <p className="font-heading text-xl font-bold text-teal">{formatCurrency(itinerary.estimatedTotalCost)}</p>
                    </div>
                  </div>
                  <div className="relative">
                    <div className="absolute left-5 top-0 bottom-0 w-px bg-border" />
                    {itinerary.days.map((day) => (
                      <div key={day.day} className="relative pl-14 pb-10 last:pb-0">
                        <div className="absolute left-3 top-1 w-5 h-5 rounded-full bg-teal border-4 border-background" />
                        <h3 className="font-heading font-semibold text-lg text-foreground mb-1">{t("budget.day")} {day.day}: {day.theme}</h3>
                        <div className="space-y-3 mt-3">
                          {day.activities.map((act, i) => (
                            <Card key={i} className="border-border">
                              <CardContent className="p-3 sm:p-4">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                                  <span className="text-xs font-medium text-teal bg-teal/10 px-2 py-1 rounded self-start shrink-0">{act.time}</span>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                      <h4 className="font-semibold text-foreground text-sm sm:text-base">{act.name}</h4>
                                      <Badge variant="secondary" className={`text-[10px] shrink-0 ${typeColors[act.type] || "bg-muted text-muted-foreground"}`}>{act.type}</Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground line-clamp-2 sm:line-clamp-1">{act.description}</p>
                                  </div>
                                  <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1 shrink-0">
                                    <p className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />{act.duration}</p>
                                    <p className="text-sm font-medium text-foreground">{formatCurrency(act.estimatedCost)}</p>
                                    <div className="flex items-center gap-1">
                                      {act.googleMapsUrl && (
                                        <a href={act.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="text-teal hover:text-teal/80" title="View on Google Maps">
                                          <Map className="w-3.5 h-3.5" />
                                        </a>
                                      )}
                                      {act.websiteUrl && act.websiteUrl !== "null" && (
                                        <a href={act.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80" title="Visit website">
                                          <ExternalLink className="w-3.5 h-3.5" />
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button onClick={saveTrip} disabled={saving} variant="outline" className="rounded-full px-6">
                    {saving ? t("explore.saving") : t("explore.saveTrip")}
                  </Button>
                </motion.div>
              )}
            </TabsContent>

            <TabsContent value="hotels" className="space-y-6">
              <Button onClick={() => fetchSuggestions("hotels")} disabled={loading} className="bg-primary text-primary-foreground rounded-full px-8">
                {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("explore.findingHotels")}</> : <>{t("explore.findHotels")} <ArrowRight className="w-4 h-4 ml-2" /></>}
              </Button>
              {hotels.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-2 gap-4">
                  {hotels.map((hotel, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                      <Card className="border-border h-full">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-heading font-semibold text-foreground">{hotel.name}</h3>
                              <p className="text-xs text-muted-foreground">{hotel.neighborhood}</p>
                            </div>
                            <Badge variant="secondary" className="bg-teal/10 text-teal text-xs">{hotel.style}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{hotel.description}</p>
                          <div className="flex items-center gap-1 mb-3">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{hotel.rating}</span>
                          </div>
                          <div className="flex flex-wrap gap-1 mb-3">
                            {hotel.amenities.slice(0, 4).map(a => (
                              <Badge key={a} variant="outline" className="text-[10px] border-border">{a}</Badge>
                            ))}
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="font-heading font-bold text-lg text-foreground">{formatCurrency(hotel.pricePerNight)}<span className="text-sm font-normal text-muted-foreground">/night</span></p>
                            <div className="flex items-center gap-2">
                              {hotel.googleMapsUrl && (
                                <a href={hotel.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="text-teal hover:text-teal/80 flex items-center gap-1 text-xs">
                                  <Map className="w-3.5 h-3.5" /> {t("explore.map")}
                                </a>
                              )}
                              {hotel.websiteUrl && hotel.websiteUrl !== "null" && (
                                <a href={hotel.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 flex items-center gap-1 text-xs">
                                  <ExternalLink className="w-3.5 h-3.5" /> {t("explore.website")}
                                </a>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </TabsContent>

            <TabsContent value="restaurants" className="space-y-6">
              <Button onClick={() => fetchSuggestions("restaurants")} disabled={loading} className="bg-primary text-primary-foreground rounded-full px-8">
                {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t("explore.findingRestaurants")}</> : <>{t("explore.findRestaurants")} <ArrowRight className="w-4 h-4 ml-2" /></>}
              </Button>
              {restaurants.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-2 gap-4">
                  {restaurants.map((rest, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                      <Card className="border-border h-full">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-heading font-semibold text-foreground">{rest.name}</h3>
                              <p className="text-xs text-muted-foreground">{rest.neighborhood} · {rest.cuisine}</p>
                            </div>
                            <Badge variant="secondary" className="bg-orange-500/10 text-orange-600 text-xs">{rest.mealType}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{rest.description}</p>
                          <div className="flex items-center gap-3 mb-3">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-sm font-medium">{rest.rating}</span>
                            </div>
                            <span className="text-sm font-medium text-foreground">{rest.priceRange}</span>
                          </div>
                          <div className="bg-muted/50 rounded-lg p-3 mb-3">
                            <p className="text-xs text-muted-foreground">{t("explore.mustTry")}</p>
                            <p className="text-sm font-medium text-foreground">{rest.mustTry}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            {rest.googleMapsUrl && (
                              <a href={rest.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="text-teal hover:text-teal/80 flex items-center gap-1 text-xs">
                                <Map className="w-3.5 h-3.5" /> {t("explore.map")}
                              </a>
                            )}
                            {rest.websiteUrl && rest.websiteUrl !== "null" && (
                              <a href={rest.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 flex items-center gap-1 text-xs">
                                <ExternalLink className="w-3.5 h-3.5" /> {t("explore.website")}
                              </a>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </TabsContent>
          </Tabs>

          {/* Interactive Map */}
          {mapPins.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
              <h2 className="font-heading text-xl font-bold text-foreground mb-3 flex items-center gap-2">
                <Map className="w-5 h-5 text-primary" /> {t("explore.mapView")}
              </h2>
              <div className="flex flex-wrap gap-3 mb-3 text-xs">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-teal inline-block" /> {t("report.activities")}</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-indigo-500 inline-block" /> {t("report.hotels")}</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-orange-500 inline-block" /> {t("report.restaurants")}</span>
              </div>
              <TravelMap pins={mapPins} />
            </motion.div>
          )}
        </div>
      </div>
      <TravelChatbot destination={destination || undefined} />
    </div>
  );
};

export default Explore;
