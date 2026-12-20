import { Sprout } from "lucide-react";
import type { Crop } from "@/lib/api/crops";
import { Button } from "@/components/shared/Button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Image from "next/image";

// Active / inactive pill. The shared StatusBadge is for API status values,
// this one is only about the crop's isActive flag.
function CropStatus({ isActive }: { isActive: boolean }) {
  return (
    <Badge
      variant="outline"
      className={
        isActive
          ? "border-success/30 bg-success/15 text-success"
          : "border-border bg-muted text-muted-foreground"
      }
    >
      {isActive ? "Active" : "Inactive"}
    </Badge>
  );
}

type CropsTableProps = {
  crops: Crop[];
  onEdit: (crop: Crop) => void;
  onToggleActive: (crop: Crop) => void;
  onDelete: (crop: Crop) => void;
};

// The crop master list: real table on desktop, cards on mobile.
export function CropsTable({ crops, onEdit, onToggleActive, onDelete }: CropsTableProps) {
  const renderActions = (crop: Crop, isMobile = false) => (
    <div className={isMobile ? "mt-3 flex flex-wrap gap-2" : "flex flex-wrap gap-1"}>
      <Button variant="ghost" size="sm" onClick={() => onEdit(crop)}>
        Edit
      </Button>
      <Button variant="outline" size="sm" onClick={() => onToggleActive(crop)}>
        {crop.isActive ? "Deactivate" : "Activate"}
      </Button>
      <Button variant="destructive" size="sm" onClick={() => onDelete(crop)}>
        Delete
      </Button>
    </div>
  );

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Crop</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Season</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {crops.map((crop) => (
              <TableRow key={crop._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
                      {crop.image ? (
                        <Image
                          src={crop.image}
                          alt=""
                          width={36}
                          height={36}
                          className="size-full object-cover"
                        />
                      ) : (
                        <Sprout className="size-4" />
                      )}
                    </span>
                    <span className="font-medium">{crop.name}</span>
                  </div>
                </TableCell>
                <TableCell>{crop.category}</TableCell>
                <TableCell>{crop.season ?? "-"}</TableCell>
                <TableCell>
                  <CropStatus isActive={Boolean(crop.isActive)} />
                </TableCell>
                <TableCell>{renderActions(crop)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <ul className="flex flex-col gap-3 md:hidden">
        {crops.map((crop) => (
          <li key={crop._id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
                  {crop.image ? (
                    <Image
                      src={crop.image}
                      alt=""
                      width={36}
                      height={36}
                      className="size-full object-cover"
                    />
                  ) : (
                    <Sprout className="size-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium">{crop.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {crop.category}, {crop.season ?? "-"}
                  </p>
                </div>
              </div>
              <CropStatus isActive={Boolean(crop.isActive)} />
            </div>

            {renderActions(crop, true)}
          </li>
        ))}
      </ul>
    </>
  );
}
