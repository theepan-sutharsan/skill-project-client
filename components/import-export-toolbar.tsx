"use client";

import * as React from "react";
import { toast } from "sonner";
import { FileDown, FileText, FileUp, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ImportExportToolbarProps {
  entityLabel: string;
  onExportCsv: () => Promise<void>;
  onExportPdf: () => Promise<void>;
  onImportCsv: (file: File) => Promise<{ created: number; updated: number; skipped: number; errors: string[] }>;
  onImported?: () => void;
  csvHint: string;
}

export function ImportExportToolbar({
  entityLabel,
  onExportCsv,
  onExportPdf,
  onImportCsv,
  onImported,
  csvHint,
}: ImportExportToolbarProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [exportingType, setExportingType] = React.useState<"csv" | "pdf" | null>(null);
  const [isImporting, setIsImporting] = React.useState(false);

  const handleExport = async (type: "csv" | "pdf") => {
    setExportingType(type);
    try {
      if (type === "csv") {
        await onExportCsv();
      } else {
        await onExportPdf();
      }
      toast.success(`${entityLabel} exported as ${type.toUpperCase()}.`);
    } catch (error: any) {
      toast.error(error?.response?.data?.error || `Could not export ${entityLabel.toLowerCase()}.`);
    } finally {
      setExportingType(null);
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setIsImporting(true);
    try {
      const result = await onImportCsv(file);
      toast.success(
        `Imported ${result.created} new, updated ${result.updated}, skipped ${result.skipped}.`
      );
      if (result.errors.length > 0) {
        toast.warning(result.errors[0]);
      }
      onImported?.();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || `Could not import ${entityLabel.toLowerCase()}.`);
    } finally {
      setIsImporting(false);
    }
  };

  const isBusy = exportingType !== null || isImporting;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={handleImport}
      />

      <Button
        variant="outline"
        disabled={isBusy}
        onClick={() => handleExport("csv")}
      >
        {exportingType === "csv" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <FileDown className="size-4" />
        )}
        Export CSV
      </Button>

      <Button
        variant="outline"
        disabled={isBusy}
        onClick={() => handleExport("pdf")}
      >
        {exportingType === "pdf" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <FileText className="size-4" />
        )}
        Export PDF
      </Button>

      <Button
        variant="outline"
        disabled={isBusy}
        onClick={() => fileInputRef.current?.click()}
      >
        {isImporting ? <Loader2 className="size-4 animate-spin" /> : <FileUp className="size-4" />}
        Import CSV
      </Button>

      <p className="w-full text-xs text-muted-foreground sm:w-auto">{csvHint}</p>
    </div>
  );
}
