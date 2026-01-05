"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: 'material' | 'comment';
  targetId: string;
  targetName?: string;
}

const REPORT_REASONS = [
  { value: "spam", label: "Spam" },
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "harassment", label: "Harassment / hate" },
  { value: "copyright", label: "Copyright violation" },
  { value: "other", label: "Other" },
];

export default function ReportModal({ isOpen, onClose, targetType, targetId, targetName }: ReportModalProps) {
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async () => {
    if (!reason) return;
    
    setIsSubmitting(true);
    try {
      const { submitReport } = await import("@/lib/actions/reports");
      
      const fullReason = reason === "other" && description
        ? `Other: ${description}`
        : description
        ? `${reason}: ${description}`
        : reason;
      
      const result = await submitReport(targetType, targetId, fullReason);
      
      if (result.success) {
        showToast("Report submitted. Thank you for helping keep the platform safe.", "success");
        setReason("");
        setDescription("");
        onClose();
      } else {
        showToast(result.error || "Failed to submit report", "error");
      }
    } catch (error) {
      showToast("An unexpected error occurred", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md backdrop-blur-md bg-background/80">
        <DialogHeader>
          <DialogTitle>Report content</DialogTitle>
          <DialogDescription>
            {targetName && (
              <span className="block mt-1 font-medium text-foreground">"{targetName}"</span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger id="reason">
                <SelectValue placeholder="Select a reason" />
              </SelectTrigger>
              <SelectContent>
                {REPORT_REASONS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              {reason === "other" ? "Describe the issue" : "Describe the issue in detail (optional)"}
            </Label>
            <Textarea
              id="description"
              placeholder="Describe the issue…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!reason || isSubmitting}
            className="bg-warning hover:bg-warning/90"
          >
            {isSubmitting ? "Submitting..." : "Submit Report"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

