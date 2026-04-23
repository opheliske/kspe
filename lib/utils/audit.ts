import { createClient } from "@/lib/supabase/client";

export async function writeAuditLog(
  action: string,
  entityType: string,
  entityId?: string
) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.rpc("write_audit_log", {
    p_user_id: user.id,
    p_action: action,
    p_entity_type: entityType,
    p_entity_id: entityId ?? null,
    p_ip: null,
    p_user_agent: navigator.userAgent,
  });
}
