import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, Wallet } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import Navbar from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/contexts/SettingsContext";

const COLORS = ["hsl(168, 55%, 42%)", "hsl(210, 50%, 15%)", "hsl(40, 30%, 60%)", "hsl(0, 84%, 60%)"];

const Budget = () => {
  const { user } = useAuth();
  const { t, formatCurrency } = useSettings();
  const [searchParams] = useSearchParams();
  const tripId = searchParams.get("id");
  const [trip, setTrip] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !tripId) { setLoading(false); return; }
    supabase.from("trips").select("*").eq("id", tripId).eq("user_id", user.id).maybeSingle()
      .then(({ data }) => { setTrip(data); setLoading(false); });
  }, [user, tripId]);

  if (loading) return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="pt-20 flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>
    </div>
  );

  if (!trip) return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="pt-20 pb-12 container mx-auto px-6 max-w-4xl">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" /> {t("report.backToTrips")}
        </Link>
        <p className="text-muted-foreground text-center py-20">{t("report.tripNotFound")}</p>
      </div>
    </div>
  );

  const itinerary = trip.itinerary as any;
  const hotels = (trip.hotels || []) as any[];
  const totalBudget = trip.budget || 0;
  const estimatedTotal = itinerary?.estimatedTotalCost || 0;
  const remaining = totalBudget - estimatedTotal;

  const dayBreakdown = itinerary?.days?.map((day: any) => {
    const cost = day.activities?.reduce((s: number, a: any) => s + ((a.actualSpent ?? a.estimatedCost) || 0), 0) || 0;
    return { name: `${t("budget.day")} ${day.day}`, cost };
  }) || [];

  const hotelTotal = hotels.reduce((s: number, h: any) => s + (h.pricePerNight || 0), 0) * (itinerary?.days?.length || 1);
  const activityTotal = dayBreakdown.reduce((s: number, d: any) => s + d.cost, 0);
  const otherTotal = Math.max(0, estimatedTotal - activityTotal - hotelTotal);

  const pieData = [
    { name: t("report.activities"), value: activityTotal },
    { name: t("report.hotels"), value: hotelTotal },
    { name: t("budget.restaurantsAndOther"), value: otherTotal },
  ].filter(d => d.value > 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
          <Link to={`/report?id=${tripId}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" /> {t("budget.backToReport")}
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="font-heading text-3xl font-bold text-foreground flex items-center gap-3">
              <Wallet className="w-8 h-8 text-teal" /> {t("budget.title")}
            </h1>
            <p className="text-muted-foreground mt-1">{trip.destination} — {itinerary?.title || ""}</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-sm text-muted-foreground mb-1">{t("budget.total")}</p>
                <p className="text-3xl font-heading font-bold text-foreground">{formatCurrency(totalBudget)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-sm text-muted-foreground mb-1">{t("budget.estimated")}</p>
                <p className="text-3xl font-heading font-bold text-teal">{formatCurrency(estimatedTotal)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-sm text-muted-foreground mb-1">{t("budget.remaining")}</p>
                <p className={`text-3xl font-heading font-bold ${remaining >= 0 ? "text-teal" : "text-destructive"}`}>
                  {formatCurrency(Math.abs(remaining))}
                  {remaining < 0 && <span className="text-sm ml-1">{t("budget.over")}</span>}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {pieData.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-heading font-semibold text-foreground mb-4">{t("budget.breakdown")}</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <RechartsTooltip formatter={(val: number) => formatCurrency(val)} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {dayBreakdown.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-heading font-semibold text-foreground mb-4">{t("budget.dailySpending")}</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={dayBreakdown}>
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <RechartsTooltip formatter={(val: number) => formatCurrency(val)} />
                      <Bar dataKey="cost" fill="hsl(168, 55%, 42%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </div>

          {itinerary?.days && (
            <div className="mt-8 space-y-4">
              {itinerary.days.map((day: any) => (
                <Card key={day.day}>
                  <CardContent className="p-5">
                    <h4 className="font-heading font-semibold text-foreground mb-3">{t("budget.day")} {day.day}: {day.theme}</h4>
                    <div className="space-y-2">
                      {day.activities?.map((act: any, i: number) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-teal bg-teal/10 px-2 py-0.5 rounded">{act.time}</span>
                            <span className="text-foreground">{act.name}</span>
                            {act.completed && <span className="text-[10px] text-teal bg-teal/10 px-1.5 py-0.5 rounded">{t("budget.completed")}</span>}
                          </div>
                          <span className="font-medium text-foreground">{formatCurrency((act.actualSpent ?? act.estimatedCost) || 0)}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Budget;
