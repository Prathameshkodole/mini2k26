import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Star, Clock, ExternalLink, Map, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import TravelMap, { type MapPin as TravelMapPin } from "@/components/TravelMap";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/contexts/SettingsContext";
import { toast } from "sonner";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

const Report = () => {
  const { user } = useAuth();
  const { t, formatCurrency, currency, currencies, convertToUSD, convertFromUSD } = useSettings();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tripId = searchParams.get("id");
  const [trip, setTrip] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [savingActivityKey, setSavingActivityKey] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !tripId) { setLoading(false); return; }
    supabase.from("trips").select("*").eq("id", tripId).eq("user_id", user.id).maybeSingle()
      .then(({ data }) => { setTrip(data); setLoading(false); });
  }, [user, tripId]);

  if (loading) return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>
    </div>
  );

  if (!trip) return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-12 container mx-auto px-6 max-w-5xl">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" /> {t("report.backToTrips")}
        </Link>
        <p className="text-muted-foreground text-center py-20">{t("report.tripNotFound")}</p>
      </div>
    </div>
  );

  const itinerary = trip.itinerary as any;
  const hotels = (trip.hotels || []) as any[];
  const restaurants = (trip.restaurants || []) as any[];

  const updateActivity = async (dayIndex: number, activityIndex: number, updates: Record<string, any>) => {
    if (!trip?.itinerary || !tripId) return;
    const nextItinerary = structuredClone(trip.itinerary);
    const targetActivity = nextItinerary?.days?.[dayIndex]?.activities?.[activityIndex];
    if (!targetActivity) return;

    Object.assign(targetActivity, updates);
    setSavingActivityKey(`${dayIndex}-${activityIndex}`);
    setTrip((prev: any) => ({ ...prev, itinerary: nextItinerary }));

    const { error } = await supabase.from("trips").update({ itinerary: nextItinerary }).eq("id", tripId).eq("user_id", user?.id);
    setSavingActivityKey(null);
    if (error) {
      toast.error(t("report.failedSaveActivity"));
    } else {
      toast.success(t("report.activityUpdated"));
    }
  };

  const mapPins: TravelMapPin[] = [];
  if (itinerary?.days) {
    itinerary.days.forEach((day: any) => {
      day.activities?.forEach((act: any) => {
        if (act.lat && act.lng) mapPins.push({ lat: act.lat, lng: act.lng, name: act.name, type: "activity", description: act.description });
      });
    });
  }
  hotels.forEach((h: any) => { if (h.lat && h.lng) mapPins.push({ lat: h.lat, lng: h.lng, name: h.name, type: "hotel", description: h.neighborhood }); });
  restaurants.forEach((r: any) => { if (r.lat && r.lng) mapPins.push({ lat: r.lat, lng: r.lng, name: r.name, type: "restaurant", description: r.cuisine }); });

  const totalCost = itinerary?.estimatedTotalCost || 0;
  const activityCost = itinerary?.days?.reduce((sum: number, day: any) =>
    sum + (day.activities?.reduce((s: number, a: any) => s + ((a.actualSpent ?? a.estimatedCost) || 0), 0) || 0), 0) || 0;
  const hotelCost = hotels.reduce((sum: number, h: any) => sum + (h.pricePerNight || 0), 0);
  const restaurantCost = totalCost - activityCost - hotelCost;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="grid lg:grid-cols-[1fr_300px] gap-8">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <Button variant="outline" size="sm" className="rounded-full" onClick={() => navigate(-1)}>
                  <ArrowLeft className="w-4 h-4 mr-1" /> {t("common.back")}
                </Button>
                <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="w-4 h-4" /> {t("report.backToTrips")}
                </Link>
              </div>

              {/* Hero */}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative rounded-2xl overflow-hidden mb-8 bg-primary">
                <div className="p-8">
                  <h1 className="font-heading text-3xl font-bold text-primary-foreground mb-2">
                    {itinerary?.title || trip.destination}
                  </h1>
                  <div className="flex items-center gap-4 text-primary-foreground/80 text-sm flex-wrap">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {trip.destination}</span>
                    {itinerary?.days && <span>{itinerary.days.length} {t("dashboard.days")}</span>}
                    {totalCost > 0 && <span>{formatCurrency(totalCost)}</span>}
                    {trip.travelers && <span>{trip.travelers} {t("dashboard.travelers")}</span>}
                  </div>
                  {itinerary?.summary && <p className="text-primary-foreground/70 text-sm mt-3">{itinerary.summary}</p>}
                </div>
              </motion.div>

              {/* Day plans */}
              {itinerary?.days?.map((day: any, dayIdx: number) => (
                <motion.div key={day.day} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={dayIdx} variants={fadeUp} className="mb-8">
                  <div className="flex items-center gap-3 mb-4">
                    <Badge className="bg-teal text-secondary-foreground rounded-full text-xs px-3">Day {day.day}</Badge>
                    <h3 className="font-heading font-semibold text-foreground">{day.theme}</h3>
                  </div>
                  <div className="space-y-3">
                    {day.activities?.map((act: any, i: number) => (
                      <Card key={i} className="border-border">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="text-xs font-medium text-teal bg-teal/10 px-2 py-1 rounded shrink-0">{act.time}</span>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-foreground text-sm">{act.name}</h4>
                              <p className="text-xs text-muted-foreground line-clamp-1">{act.description}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />{act.duration}</span>
                              <span className="text-sm font-medium text-foreground">{formatCurrency((act.actualSpent ?? act.estimatedCost) || 0)}</span>
                              {act.googleMapsUrl && <a href={act.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="text-teal hover:text-teal/80"><Map className="w-3.5 h-3.5" /></a>}
                              {act.websiteUrl && act.websiteUrl !== "null" && <a href={act.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80"><ExternalLink className="w-3.5 h-3.5" /></a>}
                            </div>
                          </div>
                          <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-3">
                            <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                              <input
                                type="checkbox"
                                checked={!!act.completed}
                                onChange={(e) => {
                                  void updateActivity(dayIdx, i, { completed: e.target.checked });
                                }}
                              />
                              {t("report.markComplete")}
                            </label>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>{t("report.actualSpending")} ({currencies[currency]} {currency})</span>
                              <input
                                type="number"
                                min="0"
                                step="1"
                                defaultValue={act.actualSpent ? Math.round(convertFromUSD(act.actualSpent || 0)) : ""}
                                onBlur={(e) => {
                                  const value = Number(e.target.value || 0);
                                  const usd = Math.round(convertToUSD(value));
                                  void updateActivity(dayIdx, i, { actualSpent: usd });
                                }}
                                className="w-28 rounded border border-border bg-background px-2 py-1 text-xs text-foreground"
                              />
                              {savingActivityKey === `${dayIdx}-${i}` && <span>{t("report.saving")}</span>}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </motion.div>
              ))}

              {/* Map */}
              {mapPins.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-8">
                  <h3 className="font-heading font-semibold text-lg text-foreground mb-3 flex items-center gap-2">
                    <Map className="w-5 h-5 text-primary" /> Map View
                  </h3>
                  <TravelMap pins={mapPins} />
                </motion.div>
              )}

              {/* Budget Allocation */}
              {totalCost > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-primary rounded-2xl p-6 text-primary-foreground">
                  <h3 className="font-heading font-semibold text-lg mb-4">{t("report.budgetAllocation")}</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { label: t("report.hotels"), amount: hotelCost },
                      { label: t("report.restaurants"), amount: Math.max(0, restaurantCost) },
                      { label: t("report.activities"), amount: activityCost },
                    ].map((item) => (
                      <div key={item.label} className="text-center">
                        <p className="text-2xl font-heading font-bold">{formatCurrency(item.amount)}</p>
                        <p className="text-sm opacity-70">{item.label}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {hotels.length > 0 && (
                <div className="bg-card rounded-xl border border-border p-5 sticky top-24">
                  <h4 className="font-heading font-semibold text-foreground mb-3">{t("report.recommendedHotels")}</h4>
                  <div className="space-y-3">
                    {hotels.slice(0, 3).map((hotel: any, i: number) => (
                      <div key={i} className="p-3 bg-muted/50 rounded-lg">
                        <p className="font-medium text-sm text-foreground">{hotel.name}</p>
                        <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                          <span>{formatCurrency(hotel.pricePerNight)}/night</span>
                          <span className="flex items-center gap-0.5">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            {hotel.rating}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {restaurants.length > 0 && (
                <div className="bg-card rounded-xl border border-border p-5">
                  <h4 className="font-heading font-semibold text-foreground mb-3">{t("report.recommendedRestaurants")}</h4>
                  <div className="space-y-3">
                    {restaurants.slice(0, 3).map((rest: any, i: number) => (
                      <div key={i} className="p-3 bg-muted/50 rounded-lg">
                        <p className="font-medium text-sm text-foreground">{rest.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{rest.cuisine} · {rest.priceRange}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Report;
