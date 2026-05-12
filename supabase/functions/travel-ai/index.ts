import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { type, destination, days, travelers, budget, preferences } = await req.json();

    if (!destination || !type) {
      return new Response(JSON.stringify({ error: "destination and type are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let systemPrompt = "";
    let userPrompt = "";

    if (type === "itinerary") {
      systemPrompt = "You are an expert travel planner. Always respond with valid JSON only, no markdown.";
      userPrompt = `Create a ${days || 3}-day itinerary for ${destination} for ${travelers || 1} traveler(s) with a budget of $${budget || 2000}. ${preferences ? `Preferences: ${preferences}` : ""}

Return ONLY a JSON object (no markdown, no code fences) with this exact structure:
{
  "title": "Trip title",
  "summary": "Brief description",
  "days": [
    {
      "day": 1,
      "theme": "Day theme",
      "activities": [
        {
          "time": "9:00 AM",
          "name": "Activity name",
          "description": "Brief description",
          "type": "Sightseeing",
          "duration": "2 hrs",
          "estimatedCost": 25,
          "lat": 35.6762,
          "lng": 139.6503,
          "googleMapsUrl": "https://www.google.com/maps/search/Activity+name+${encodeURIComponent(destination)}",
          "websiteUrl": "https://example.com or null if unknown"
        }
      ]
    }
  ],
  "estimatedTotalCost": 1500
}

IMPORTANT: For each activity, provide accurate latitude and longitude coordinates. Also provide a real Google Maps search URL using: https://www.google.com/maps/search/PLACE+NAME+CITY+COUNTRY. For websiteUrl, provide the official website if you know it, otherwise set it to null.`;
    } else if (type === "hotels") {
      systemPrompt = "You are a hotel recommendation expert. Always respond with valid JSON only, no markdown.";
      userPrompt = `Recommend 5 hotels in ${destination} for ${travelers || 1} traveler(s) with a budget of $${budget || 200}/night. ${preferences ? `Preferences: ${preferences}` : ""}

Return ONLY a JSON object (no markdown, no code fences):
{
  "hotels": [
    {
      "name": "Hotel name",
      "description": "Brief description",
      "pricePerNight": 150,
      "rating": 4.5,
      "amenities": ["WiFi", "Pool", "Spa"],
      "neighborhood": "Area name",
      "style": "Luxury",
      "lat": 35.6762,
      "lng": 139.6503,
      "googleMapsUrl": "https://www.google.com/maps/search/Hotel+Name+${encodeURIComponent(destination)}",
      "websiteUrl": "https://hotelwebsite.com or null if unknown"
    }
  ]
}

IMPORTANT: For each hotel, provide accurate latitude and longitude coordinates. Also provide a Google Maps search URL. For websiteUrl, provide the official URL if known, otherwise null.`;
    } else if (type === "restaurants") {
      systemPrompt = "You are a food and restaurant expert. Always respond with valid JSON only, no markdown.";
      userPrompt = `Recommend 5 restaurants in ${destination} for ${travelers || 1} traveler(s) with a budget of $${budget || 50}/meal. ${preferences ? `Preferences: ${preferences}` : ""}

Return ONLY a JSON object (no markdown, no code fences):
{
  "restaurants": [
    {
      "name": "Restaurant name",
      "cuisine": "Cuisine type",
      "description": "Brief description",
      "priceRange": "$$",
      "rating": 4.5,
      "mustTry": "Signature dish",
      "neighborhood": "Area name",
      "mealType": "Dinner",
      "lat": 35.6762,
      "lng": 139.6503,
      "googleMapsUrl": "https://www.google.com/maps/search/Restaurant+Name+${encodeURIComponent(destination)}",
      "websiteUrl": "https://restaurantwebsite.com or null if unknown"
    }
  ]
}

IMPORTANT: For each restaurant, provide accurate latitude and longitude coordinates. Also provide a Google Maps search URL. For websiteUrl, provide the official URL if known, otherwise null.`;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited, please try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI usage limit reached. Please add credits." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";
    console.log("AI raw response length:", content.length);

    let result;
    try {
      const cleaned = content.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
      result = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error("JSON parse error:", parseErr);
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("Could not parse AI response as JSON");
      }
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("travel-ai error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
