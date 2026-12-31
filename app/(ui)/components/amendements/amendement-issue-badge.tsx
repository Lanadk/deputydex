import React from "react";
import { BadgeLib } from "lana-ui";
import { amendementIssueColor } from "@/app/(ui)/_shared/adapter/amendement-issue.adapter";
import type { AmendementIssueDTO } from "@/app/contracts/api.types";

export function AmendementIssueBadge({ issue }: Readonly<{ issue: AmendementIssueDTO }>) {
    return (
        <BadgeLib
            text={issue.libelle}
            style={{ border: `1px solid ${amendementIssueColor(issue.code)}`, background: "transparent", color: "inherit" }}
        />
    );
}
