import { LucideIcon } from "lucide-react";
import {IconType} from "react-icons";
export interface AnchorSection {
    id: string;
    label: string;
    icon: LucideIcon | IconType;
    /** Sous-entrées de la nav, dans l'ordre de la page. */
    children?: { id: string; label: string }[];
}
