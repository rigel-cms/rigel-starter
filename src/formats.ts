const articleDate = { type: "date", options: { dateStyle: "long" } } as const;
const minutes = { type: "number", options: { style: "unit", unit: "minute", unitDisplay: "long" } } as const;

export const formats = {
  articleDate, articleDateFr: { ...articleDate, locale: "fr" },
  minutes, minutesFr: { ...minutes, locale: "fr" },
};