import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

/**
 * What a server-side core function needs to act for a user: a database client
 * and that user's id. Signed-in functions pass their session; background runs
 * pass a client whose access was checked for that user first.
 */
export interface CoreContext {
  supabase: SupabaseClient<Database>;
  userId: string;
}
