"use client";

import React from "react";
import dynamic from "next/dynamic";

const CircularGallery = dynamic(() => import("./CircularGallery"), {
  ssr: false,
});

interface CircularGalleryWrapperProps {
  items: any[];
  bend?: number;
  textColor?: string;
  borderRadius?: number;
  font?: string;
  fontUrl?: string;
  scrollSpeed?: number;
  scrollEase?: number;
}

export default function CircularGalleryWrapper(props: CircularGalleryWrapperProps) {
  return <CircularGallery {...props} />;
}
