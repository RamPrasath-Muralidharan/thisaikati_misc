export const HAYAGRIVA_SANGALPAMS = [
  { id: "vedic-scholars", label: "ஸம்பூர்ண வேதவித்வான்கள் சம்பாவனை", amount: 400000 },
  { id: "thadiyaradhanai", label: "ததீயாராதனை (சமாராதனை)", amount: 10000 },
  { id: "nithya-homam", label: "நித்ய ஹோம ஸம்பூர்ண உபயம்", amount: 8000 },
  { id: "thiruppavadai", label: "திருப்பாவாடை உபயம்", amount: 6000 },
  { id: "pushpa-kaingaryam", label: "புஷ்ப கைங்கர்யம்", amount: 5000 },
  { id: "annadhanam", label: "அன்னதான உபயம்", amount: 3000 },
  { id: "poornahuthi-thirumanjanam", label: "பூர்ணாஹுதி திருமஞ்சன உபயம்", amount: 1000 },
  { id: "homam-sankalpam", label: "ஹோம ஸங்கல்பம்", amount: 500 },
  { id: "hayagriva-sahasranama-archanai", label: "ஸ்ரீ ஹயக்ரீவ ஸஹஸ்ரநாம மஹா அர்ச்சனை", amount: 150 },
] as const

export function getHayagrivaSangalpam(id: string) {
  return HAYAGRIVA_SANGALPAMS.find((sangalpam) => sangalpam.id === id)
}
