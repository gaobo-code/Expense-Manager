import { createClient } from "@/lib/supabase/server";
import { TransactionsView, type Transaction } from "@/components/transactions-view";
import type { Category } from "@/lib/categories";
import type { Customer } from "@/lib/customers";
import { redirect } from "next/navigation";

export const instant = false;

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createClient();
  const query = await searchParams;

  // Validate (and, when necessary, refresh) the session before issuing RLS-
  // protected queries. On the first request after sign-in, querying immediately
  // can otherwise use the pre-login auth state and make an empty account look
  // like a missing transactions table.
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login?next=/");
  }

  const [transactionsResult, categoriesResult, customersResult] = await Promise.all([
    supabase.from("transactions").select("id, transaction_date, amount, category, category_id, account_type, currency, customer_id, customers(name)").order("transaction_date", { ascending: false }),
    supabase.from("categories").select("id, parent_id, user_id, name_zh, name_en, amount_effect, sort_order, created_at, updated_at").order("created_at"),
    supabase.from("customers").select("id, user_id, name, created_at, updated_at").order("name"),
  ]);
  return <TransactionsView
    transactions={(transactionsResult.data ?? []) as unknown as Transaction[]}
    categories={(categoriesResult.data ?? []) as Category[]}
    customers={(customersResult.data ?? []) as Customer[]}
    hasError={Boolean(transactionsResult.error || categoriesResult.error || customersResult.error)}
    errorCode={query.error}
  />;
}
