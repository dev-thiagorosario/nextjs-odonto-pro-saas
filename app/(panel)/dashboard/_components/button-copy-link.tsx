"use client";

import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";

export function ButtonCopyLink({ userId }: { userId: string }) {

  async function handleCopyLink() {
    await navigator.clipboard.writeText(
      `${process.env.NEXT_PUBLIC_URL}/clinica/${userId}`
    );
  }

  return (
    <div>
      <Button onClick={handleCopyLink}>
        <Copy className="w-5 h-5" />
      </Button>
    </div>
  );
}
