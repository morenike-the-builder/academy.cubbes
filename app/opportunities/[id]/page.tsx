import { Opportunity } from "@/components/screens/opportunities";

export const metadata = { title: "Opportunity" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <Opportunity id={(await params).id} />; }
