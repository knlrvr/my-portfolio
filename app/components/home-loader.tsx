"use client";

import { useEffect, useState } from "react";
import CubeLoader from "./cube-loader";

// Lives as long as the tab's JS does: resets on a full page load, but survives
// client-side navigation, so clicking back to home doesn't replay the loader.
let played = false;

export default function HomeLoader() {
  const [show] = useState(!played);

  useEffect(() => {
    played = true;
  }, []);

  return show ? <CubeLoader /> : null;
}
