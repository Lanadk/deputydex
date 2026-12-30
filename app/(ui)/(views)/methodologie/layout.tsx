import { notFound } from "next/navigation";
import { METHODOLOGIE_VISIBLE } from "@/app/(ui)/components/methodologie/visibilite";

export default function MethodologieLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    if (!METHODOLOGIE_VISIBLE) notFound();
    return children;
}
