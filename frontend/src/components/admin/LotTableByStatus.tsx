"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Badge, Button } from "@/components/ui";
import { TableWrapper } from "@/components/layout";
import { ROUTES } from "@/lib/constants/routes";
import {
  formatLotDisplayTitle,
  formatLotLocationCityState,
} from "@/lib/utils/lotDisplay";
import type { Lot, LotLifecycleStatus } from "@/lib/types";
import { LOT_LIFECYCLE_STATUS, LOT_STATUS_LABELS } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import {
  tableBase,
  tableHeaderRow,
  tableHeaderCell,
  tableRow,
  tableCell,
  tableCellHighlight,
} from "@/styles/uiVariants";
import { sectionContainer } from "@/styles/uiVariants";

export interface LotTableByStatusProps {
  groupedLots: Map<string, Lot[]>;
  lifecycleOrder: LotLifecycleStatus[];
  formatCurrency: (value: number) => string;
  onCloseLot?: (lotId: string) => void;
  onPublishLot?: (lotId: string) => void;
  onDeleteLot?: (lotId: string) => void;
  className?: string;
}

export function LotTableByStatus({
  groupedLots,
  lifecycleOrder,
  formatCurrency,
  onCloseLot,
  onPublishLot,
  onDeleteLot,
  className,
}: LotTableByStatusProps) {
  const router = useRouter();

  return (
    <div className={cn(sectionContainer, className)}>
      {lifecycleOrder.map((status) => {
        const statusLots = groupedLots.get(status) ?? [];
        if (statusLots.length === 0) return null;

        return (
          <Card key={status}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">
                {LOT_STATUS_LABELS[status]} ({statusLots.length})
              </CardTitle>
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
                        Current Bid
                      </th>
                      <th className={tableHeaderCell} scope="col">
                        Asking Price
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
                    {statusLots.map((lot) => (
                      <tr key={lot.id} className={tableRow}>
                        <td className={tableCellHighlight}>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge lotStatus={lot.status} />
                            {formatLotDisplayTitle(lot.id)}
                          </div>
                        </td>
                        <td className={tableCell}>
                          {lot.currentPrice != null
                            ? formatCurrency(lot.currentPrice)
                            : "—"}
                        </td>
                        <td className={tableCell}>
                          {lot.buyNowPrice != null
                            ? formatCurrency(lot.buyNowPrice)
                            : "—"}
                        </td>
                        <td className={tableCell}>
                          {formatLotLocationCityState(lot) || "—"}
                        </td>
                        <td className={tableCell}>
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                router.push(ROUTES.adminLotEdit(lot.id.toString()))
                              }
                            >
                              {lot.status === LOT_LIFECYCLE_STATUS.WITHDRAWN ||
                              lot.status === LOT_LIFECYCLE_STATUS.PENDING_CLOSE
                                ? "View"
                                : "Edit"}
                            </Button>
                            {lot.status === LOT_LIFECYCLE_STATUS.PENDING_CLOSE &&
                              onCloseLot && (
                                <Button
                                  type="button"
                                  variant="primary"
                                  size="sm"
                                  onClick={() => onCloseLot(lot.id.toString())}
                                >
                                  Close
                                </Button>
                              )}
                            {lot.status === LOT_LIFECYCLE_STATUS.DRAFT &&
                              onPublishLot && (
                                <Button
                                  type="button"
                                  variant="success"
                                  size="sm"
                                  onClick={() =>
                                    onPublishLot(lot.id.toString())
                                  }
                                >
                                  Publish
                                </Button>
                              )}
                            {lot.status === LOT_LIFECYCLE_STATUS.ACTIVE &&
                              onCloseLot && (
                                <Button
                                  type="button"
                                  variant="primary"
                                  size="sm"
                                  onClick={() => onCloseLot(lot.id.toString())}
                                >
                                  Close
                                </Button>
                              )}
                            {onDeleteLot && (
                              <Button
                                type="button"
                                variant="danger"
                                size="sm"
                                onClick={() =>
                                  onDeleteLot(lot.id.toString())
                                }
                              >
                                Delete
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrapper>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
