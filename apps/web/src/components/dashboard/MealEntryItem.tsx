
"use client";

import { Trash2, Edit2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MealEntry } from "@/types/index";

interface MealEntryItemProps {
  entry: MealEntry;
  onEdit: (entry: MealEntry) => void;
  onDelete: (id: string) => void;
}

export default function MealEntryItem({
  entry,
  onEdit,
  onDelete,
}: MealEntryItemProps) {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(entry.id);
  };

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 p-4 rounded-lg border border-gray-100 bg-white hover:border-emerald-200 hover:bg-emerald-50 transition-colors",
        entry.mealType === "breakfast" && "border-emerald-50",
        entry.mealType === "lunch" && "border-blue-50",
        entry.mealType === "dinner" && "border-purple-50",
        entry.mealType === "snack" && "border-orange-50",
      )}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-gray-900">{entry.foodName}</span>
            <span className="text-gray-500">
              ×{entry.quantity} {entry.servingUnit}
            </span>
          </div>
          <div className="ml-auto text-right text-sm">
            <span className="font-semibold text-gray-900 block">
              {entry.calories} kcal
            </span>
            {entry.price && (
              <span className="font-medium text-emerald-600 block">
                ${entry.price.toFixed(2)}
              </span>
            )}
            <span className="text-xs text-gray-400">{entry.time}</span>
          </div>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs">
          <span className="text-gray-500">{entry.mealType}</span>
          <span className="text-gray-500">
            • {entry.servingSize}g per serving
          </span>
          {entry.priceTag && (
            <Badge variant="outline" className="h-5 text-[10px]">
              {entry.priceTag}
            </Badge>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onEdit(entry)}
          aria-label="Edit meal"
        >
          <Edit2 size={16} />
        </Button>
        <Button
          variant="destructive"
          size="icon"
          onClick={handleDelete}
          aria-label="Delete meal"
        >
          <Trash2 size={16} />
        </Button>
      </div>
    </div>
  );
}
