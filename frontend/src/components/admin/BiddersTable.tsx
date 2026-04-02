"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Button } from "@/components/ui";
import { TableWrapper } from "@/components/layout";
import { cn } from "@/lib/utils/cn";
import {
  tableBaseFixed,
  tableHeaderRow,
  tableHeaderCellCompact,
  tableRow,
  tableCellCompact,
  tableCellHighlightCompact,
  tableCellActions,
} from "@/styles/uiVariants";
import { Profile } from "@/lib/api/profiles";
import { formatUsPhoneDisplay } from "@/lib/utils/format";

export interface BiddersTableProps {
  bidders: Profile[];
  onRemove?: (id: string) => void;
  onEditContact?: (bidder: Profile) => void;
  className?: string;
}

export function BiddersTable({
  bidders,
  onRemove,
  onEditContact,
  className,
}: BiddersTableProps) {
  const count = bidders.length;

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle>Bidder Accounts ({count})</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <TableWrapper>
          <table className={tableBaseFixed} role="table">
            <thead>
              <tr className={tableHeaderRow}>
                <th className={cn(tableHeaderCellCompact, "w-[5rem]")} scope="col">
                  Bidder #
                </th>
                <th className={cn(tableHeaderCellCompact, "w-[20%]")} scope="col">
                  Name
                </th>
                <th className={cn(tableHeaderCellCompact, "min-w-0")} scope="col">
                  Email
                </th>
                <th className={cn(tableHeaderCellCompact, "min-w-[7rem]")} scope="col">
                  Phone
                </th>
                <th className={cn(tableHeaderCellCompact, "w-[5.5rem]")} scope="col">
                  Created
                </th>
                {(onRemove || onEditContact) && (
                  <th
                    className={cn(tableHeaderCellCompact, "w-[11rem] min-w-[11rem]")}
                    scope="col"
                  >
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {bidders.map((bidder) => (
                <tr key={bidder.id} className={tableRow}>
                  <td className={tableCellHighlightCompact}>
                    B{bidder.bidderNumber}
                  </td>
                  <td className={tableCellCompact}>{bidder.displayName}</td>
                  <td className={tableCellCompact}>{bidder.email ?? "—"}</td>
                  <td className={tableCellCompact}>
                    {formatUsPhoneDisplay(bidder.phone ?? "") || "—"}
                  </td>
                  <td className={tableCellCompact}>
                    {new Date(bidder.createdAt).toLocaleDateString()}
                  </td>
                  {(onRemove || onEditContact) && (
                    <td className={tableCellActions}>
                      <div className="flex flex-wrap items-center gap-2">
                        {onEditContact && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onEditContact(bidder)}
                          >
                            Edit
                          </Button>
                        )}
                        {onRemove && (
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => onRemove(bidder.id)}
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrapper>
      </CardContent>
    </Card>
  );
}
