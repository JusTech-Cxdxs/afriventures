"use client";
import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { Assistant } from "./Assistant";

// Loaded after the page, so that it never slows the first view.
const Loaded = dynamic(() => import("./Assistant").then((m) => m.Assistant), { ssr: false });

export const AssistantButton = (props: ComponentProps<typeof Assistant>) => <Loaded {...props} />;
