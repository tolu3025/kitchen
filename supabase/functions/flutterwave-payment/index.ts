// Supabase Edge Function: flutterwave-payment
// Deploy with: supabase functions deploy flutterwave-payment
// Required secrets: FLUTTERWAVE_SECRET_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const flwKey = Deno.env.get("FLUTTERWAVE_SECRET_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const body = await req.json();
    const { action } = body;

    if (action === "initialize") {
      const { orderId, amount, email, name, phone, redirectUrl } = body;
      const txRef = `BATIFE-${orderId.slice(0, 8)}-${Date.now()}`;

      if (!flwKey) {
        return new Response(
          JSON.stringify({
            error: "FLUTTERWAVE_SECRET_KEY not configured",
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const flwRes = await fetch("https://api.flutterwave.com/v3/payments", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${flwKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tx_ref: txRef,
          amount,
          currency: "NGN",
          redirect_url: redirectUrl,
          customer: { email, phonenumber: phone, name },
          customizations: {
            title: "Batife Kitchen",
            description: `Order #${orderId.slice(0, 8)}`,
          },
        }),
      });

      const flwData = await flwRes.json();
      if (flwData.status !== "success") {
        throw new Error(flwData.message || "Flutterwave initialization failed");
      }

      await supabase
        .from("orders")
        .update({ payment_reference: txRef })
        .eq("id", orderId);

      return new Response(
        JSON.stringify({ paymentLink: flwData.data.link, txRef }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "verify") {
      const { transactionId, orderId } = body;
      const verifyRes = await fetch(
        `https://api.flutterwave.com/v3/transactions/${transactionId}/verify`,
        {
          headers: { Authorization: `Bearer ${flwKey}` },
        }
      );
      const verifyData = await verifyRes.json();

      if (
        verifyData.status === "success" &&
        verifyData.data?.status === "successful"
      ) {
        await supabase
          .from("orders")
          .update({ payment_status: "paid", status: "confirmed" })
          .eq("id", orderId);

        return new Response(JSON.stringify({ verified: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ verified: false }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
