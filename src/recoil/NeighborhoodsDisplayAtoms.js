"use client";

import { atom } from "recoil";

export const destination = atom({
  key: "destination",
  default: "Paris",
});

export const neighborhoodRecommendationList = atom({
  key: "neighborhoodRecommendationList",
  default: [],
});
