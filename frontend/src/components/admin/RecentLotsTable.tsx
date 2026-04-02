import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Badge } from "@/components/ui/Badge";
import { TableWrapper } from "@/components/layout";
import type { Lot } from "@/lib/types";
import {
  formatLotDisplayTitle,
  formatLotLocationCityState,
} from "@/lib/utils/lotDisplay";
import { cn } from "@/lib/utils/cn";
import {
  tableBase,
  tableHeaderRow,
  tableHeaderCell,
  tableRow,
  tableCell,
  tableCellHighlight,
  linkPrimary,
} from "@/styles/uiVariants";

export interface RecentLotsTableProps {
  lots: Lot[];
  viewAllHref: string;
  formatCurrency: (value: number) => string;
  className?: string;
}

export function RecentLotsTable({
  lots,
  viewAllHref,
  formatCurrency,
  className,
}: RecentLotsTableProps) {
  return (
    <Card className={cn(className)}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Recent Lots</CardTitle>
        <Link href={viewAllHref} className={linkPrimary}>
          View all
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        <TableWrapper>
          <table className={tableBase} role="table">
            <thead>
              <tr className={tableHeaderRow}>
                <th className={tableHeaderCell} scope="col">
                  Lot
                </th>
                <th className={tableHeaderCell} scope="col">
                  Status
                </th>
                <th className={tableHeaderCell} scope="col">
                  Current Bid
                </th>
                <th className={tableHeaderCell} scope="col">
                  Location
                </th>
                <th className={tableHeaderCell} scope="col">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {lots.map((lot) => (
                <tr key={lot.id} className={tableRow}>
                  <td className={tableCellHighlight}>
                    {formatLotDisplayTitle(lot.id)}
                  </td>
                  <td className={tableCell}>
                    <Badge lotStatus={lot.status} />
                  </td>
                  <td className={tableCell}>
                    {lot.currentPrice != null
                      ? formatCurrency(lot.currentPrice)
                      : "—"}
                  </td>
                  <td className={tableCell}>
                    {formatLotLocationCityState(lot) || "—"}
                  </td>
                  <td className={tableCell}>
                    <Link href={`/admin/lots/${lot.id}`} className={linkPrimary}>
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrapper>
      </CardContent>
    </Card>
  );
}
