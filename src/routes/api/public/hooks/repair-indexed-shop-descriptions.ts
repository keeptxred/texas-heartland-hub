import { createFileRoute } from "@tanstack/react-router";
import { printifyDescription } from "@/lib/printify-description";

// One-time guarded website catalog repair. Do not edit Printify or Etsy products,
// routing, titles, variants, prices or any other product fields.
const IDS = [
  "6a45389b4a06e00a2f00683c", "6a442df46ffc0e3b360ce6bd",
  "6a52e202fd678250810a14fd", "6a550682b08986747003b066",
  "6a500b2ff2038250b80cad63", "6a45407bf91b2ba6ea0c1afc",
  "6a466888b706a0bfc50e0a2e",
] as const;
type SupplierProduct = { id: string; description?: string };
async function repair(request: Request) {
  const credential = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!credential || request.headers.get("x-reconcile-service-role-key") !== credential) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const mode = new URL(request.url).searchParams.get("mode");
  if (mode !== "inspect" && mode !== "apply") return Response.json({ ok: false, error: "Invalid mode" }, { status: 400 });
  const token = process.env.PRINTIFY_API_TOKEN;
  const configuredShop = process.env.PRINTIFY_SHOP_ID;
  // Verified connected shop ID from the authorized provider catalog.
  const shop = "28098650";
  if (!token || !configuredShop) return Response.json({ok:false,error:"Missing provider configuration"}, {status:503});
  if (configuredShop !== shop) {
    if (/^\d+$/.test(configuredShop)) return Response.json({ok:false,error:"Unexpected configured shop"}, {status:409});
    const response = await fetch("https://api.printify.com/v1/shops.json",{
      headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(15000)
    });
    if (!response.ok) return Response.json({ok:false,error:"Supplier shop lookup failed",status:response.status},{status:502});
    const shops = await response.json() as {id:number;title:string}[];
    const matches = shops.filter(item=>item.title.toLowerCase().includes(configuredShop.toLowerCase()));
    if (matches.length!==1 || String(matches[0].id)!==shop) return Response.json({ok:false,error:"Configured shop did not match verified shop"}, {status:409});
  }
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("products").select("id,description,source,publish_keeptxred").in("id",[...IDS]);
  if (error || !data || data.length !== IDS.length || data.some(row=>row.source!=="printify" || !row.publish_keeptxred)) {
    return Response.json({ok:false,error:"Unexpected catalog scope"}, {status:409});
  }
  const plans: {id:string; before:string; after:string; status:string}[] = [];
  // Validate all seven rows before any writes; do not change previously repaired copy.
  for (const id of IDS) {
    const row = data.find(item=>item.id===id)!;
    const before = row.description ?? "";
    if (before.length !== 800) {
      if (before.length > 800) { plans.push({id,before,after:before,status:"already-complete"}); continue; }
      return Response.json({ok:false,error:"Unexpected legacy length",id,length:before.length},{status:409});
    }
    const response = await fetch(`https://api.printify.com/v1/shops/${shop}/products/${id}.json`,{
      headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(15000)
    });
    if (!response.ok) return Response.json({ok:false,error:"Supplier product retrieval failed",id,status:response.status},{status:502});
    const supplier = await response.json() as SupplierProduct;
    const after = printifyDescription(supplier.description ?? "");
    // The provider may have changed a listing since the legacy import. Do not overwrite
    // a description unless the legacy 800-character value is its exact prefix.
    if (supplier.id!==id || after.length<=800 || !after.startsWith(before)) {
      return Response.json({ok:false,error:"Supplier copy did not match legacy prefix",id,sourceLength:after.length},{status:409});
    }
    plans.push({id,before,after,status:"would-repair"});
  }
  if (mode==="apply") for (const plan of plans.filter(x=>x.status==="would-repair")) {
    const { data: updated, error: updateError } = await supabaseAdmin.from("products")
      .update({description:plan.after}).eq("id",plan.id).eq("source","printify")
      .eq("publish_keeptxred",true).eq("description",plan.before).select("id,description");
    if (updateError || updated?.length!==1 || updated[0].description!==plan.after) {
      return Response.json({ok:false,error:"Guarded description update failed",id:plan.id},{status:409});
    }
    plan.status="repaired";
  }
  return Response.json({ok:true,mode,rows:plans.map(x=>({id:x.id,beforeLength:x.before.length,afterLength:x.after.length,status:x.status}))});
}
export const Route = createFileRoute("/api/public/hooks/repair-indexed-shop-descriptions")({
  server:{handlers:{POST:({request})=>repair(request),GET:()=>Response.json({ok:false,error:"Method not allowed"},{status:405,headers:{Allow:"POST"}})}}
});
