import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Clock, Trash2, Eye, Wallet, Loader2, Plane, Hotel, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/contexts/SettingsContext";
import { toast } from "sonner";

interface TripRow {
  id: string;
  destination: string;
  start_date: string | null;
  end_date: string | null;
  travelers: number | null;
  budget: number | null;
  itinerary: any;
  hotels: any;
  restaurants: any;
  created_at: string;
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

const Dashboard = () => {
  const { user } = useAuth();
  const { t, formatCurrency } = useSettings();
  const navigate = useNavigate();
  const [trips, setTrips] = useState<TripRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchTrips = async () => {
      const { data, error } = await supabase
        .from("trips")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) {
        toast.error(t("dashboard.failedLoadTrips"));
      } else {
        setTrips(data || []);
      }
      setLoading(false);
    };
    fetchTrips();
  }, [user]);

  const deleteTrip = async (tripId: string) => {
    const { error } = await supabase.from("trips").delete().eq("id", tripId);
    if (error) {
      toast.error(t("dashboard.failedDeleteTrip"));
    } else {
      setTrips((prev) => prev.filter((t) => t.id !== tripId));
      toast.success(t("dashboard.tripDeleted"));
    }
  };

  const getDays = (trip: TripRow) => {
    if (trip.itinerary?.days) return trip.itinerary.days.length;
    if (trip.start_date && trip.end_date) {
      const diff = Math.ceil((new Date(trip.end_date).getTime() - new Date(trip.start_date).getTime()) / 86400000) + 1;
      return diff > 0 ? diff : 1;
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" />
            {t("nav.home")}
          </Link>

          <motion.div initial="hidden" animate="visible" className="mb-8">
            <motion.h1 variants={fadeUp} custom={0} className="font-heading text-3xl md:text-4xl font-bold text-foreground">
              {t("dashboard.title")}
            </motion.h1>
            <motion.p variants={fadeUp} custom={1} className="text-muted-foreground mt-1">
              {t("dashboard.subtitle")}
            </motion.p>
          </motion.div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : trips.length === 0 ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
              <Plane className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <h2 className="font-heading text-xl font-semibold text-foreground mb-2">{t("dashboard.noTrips")}</h2>
              <p className="text-muted-foreground mb-6">{t("dashboard.noTripsDesc")}</p>
              <Link to="/explore">
                <Button className="bg-primary text-primary-foreground rounded-full px-8">{t("dashboard.explore")}</Button>
              </Link>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {trips.map((trip, i) => {
                const dayCount = getDays(trip);
                const totalCost = trip.itinerary?.estimatedTotalCost;
                return (
                  <motion.div key={trip.id} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i} variants={fadeUp}>
                    <Card className="border-border overflow-hidden">
                      <CardContent className="p-0">
                        <div className="flex flex-col sm:flex-row">
                          <div className="flex-1 p-5 sm:p-6">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h3 className="font-heading text-lg font-semibold text-foreground flex items-center gap-2">
                                  <MapPin className="w-4 h-4 text-teal shrink-0" />
                                  {trip.destination}
                                </h3>
                                {trip.itinerary?.title && (
                                  <p className="text-sm text-muted-foreground mt-0.5">{trip.itinerary.title}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2 mb-4">
                              {dayCount && (
                                <Badge variant="secondary" className="bg-muted text-muted-foreground rounded-full text-xs">
                                  {dayCount} {t("dashboard.days")}
                                </Badge>
                              )}
                              {trip.travelers && (
                                <Badge variant="secondary" className="bg-muted text-muted-foreground rounded-full text-xs">
                                  {trip.travelers} {t("dashboard.travelers")}
                                </Badge>
                              )}
                              {totalCost && (
                                <Badge variant="secondary" className="bg-teal/10 text-teal rounded-full text-xs">
                                  {formatCurrency(totalCost)}
                                </Badge>
                              )}
                            </div>
                            {trip.itinerary?.summary && (
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{trip.itinerary.summary}</p>
                            )}
                            <div className="flex items-center gap-2 flex-wrap">
                              <Button size="sm" className="rounded-full gap-1.5 bg-primary text-primary-foreground" onClick={() => navigate(`/report?id=${trip.id}`)}>
                                <Eye className="w-3.5 h-3.5" /> {t("dashboard.viewReport")}
                              </Button>
                              <Button size="sm" variant="outline" className="rounded-full gap-1.5" onClick={() => navigate(`/budget?id=${trip.id}`)}>
                                <Wallet className="w-3.5 h-3.5" /> {t("dashboard.budget")}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="rounded-full gap-1.5"
                                onClick={() => navigate(`/explore?destination=${encodeURIComponent(trip.destination)}&tab=hotels&travelers=${trip.travelers ?? 2}&budget=${trip.budget ?? 2000}`)}
                              >
                                <Hotel className="w-3.5 h-3.5" /> {t("explore.findHotels")}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="rounded-full gap-1.5"
                                onClick={() => navigate(`/explore?destination=${encodeURIComponent(trip.destination)}&tab=restaurants&travelers=${trip.travelers ?? 2}&budget=${trip.budget ?? 2000}`)}
                              >
                                <Utensils className="w-3.5 h-3.5" /> {t("explore.findRestaurants")}
                              </Button>
                              <Button size="sm" variant="ghost" className="rounded-full gap-1.5 text-destructive hover:text-destructive" onClick={() => deleteTrip(trip.id)}>
                                <Trash2 className="w-3.5 h-3.5" /> {t("dashboard.delete")}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
