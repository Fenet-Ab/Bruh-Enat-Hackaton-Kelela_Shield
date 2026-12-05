import type { Metadata } from "next";
import { ImageDnaTool } from "@/components/image-dna/image-dna-tool";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Image DNA",
};

export default function ImageDnaPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Image DNA"
        title="Check whether an image may have been shared, without uploading it"
        description="Kelela creates a short “fingerprint” (a perceptual hash) of an image entirely inside your browser. You can compare images for similarity and register a fingerprint you may want to keep track of — the image itself is never sent anywhere."
      />

      <ImageDnaTool />
    </div>
  );
}
